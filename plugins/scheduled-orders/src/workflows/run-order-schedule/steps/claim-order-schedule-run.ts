import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import type {
  OrderScheduleAddress,
  OrderScheduleFrequency,
  OrderScheduleItem,
} from "../../../modules/order-schedule/types"
import { orderScheduleService } from "../../../order-schedules/access"

export type ClaimOrderScheduleRunInput = { id: string; now: string }

export type ScheduledCart = {
  schedule_id: string
  customer_id: string
  region_id: string
  sales_channel_id: string
  items: OrderScheduleItem[]
  shipping_address: OrderScheduleAddress | null
  billing_address: OrderScheduleAddress | null
  shipping_option_id: string | null
}

export type ClaimedRun = {
  // The schedule's date has come. A date whose run already exists is only moved on.
  due: boolean
  claimed: boolean
  run_id: string | null
  scheduled_for: string
  dates: { frequency: OrderScheduleFrequency; starts_at: string; ends_at: string | null }
  cart: ScheduledCart | null
}

const NOT_DUE: ClaimedRun = {
  due: false,
  claimed: false,
  run_id: null,
  scheduled_for: "",
  dates: { frequency: "once", starts_at: "", ends_at: null },
  cart: null,
}

// Records the run before anything is placed. The unique index on (schedule, date) means a second worker, or a retry
// after a crash, finds the run and never places the date again.
export const claimOrderScheduleRunStep = createStep(
  "claim-order-schedule-run",
  async (input: ClaimOrderScheduleRunInput, { container }) => {
    const service = orderScheduleService(container)
    const [schedule] = await service.listOrderSchedules({ id: input.id })
    if (
      !schedule ||
      schedule.status !== "active" ||
      !schedule.next_run_at ||
      new Date(schedule.next_run_at) > new Date(input.now)
    ) {
      return new StepResponse<ClaimedRun, string | null>(NOT_DUE, null)
    }
    const scheduledFor = new Date(schedule.next_run_at)
    const claim: ClaimedRun = {
      due: true,
      claimed: false,
      run_id: null,
      scheduled_for: scheduledFor.toISOString(),
      dates: {
        frequency: schedule.frequency,
        starts_at: new Date(schedule.starts_at).toISOString(),
        ends_at: schedule.ends_at ? new Date(schedule.ends_at).toISOString() : null,
      },
      cart: null,
    }
    const [existing] = await service.listOrderScheduleRuns({ schedule_id: schedule.id, scheduled_for: scheduledFor })
    if (existing) {
      return new StepResponse<ClaimedRun, string | null>(claim, null)
    }
    const run = await service.createOrderScheduleRuns({
      schedule_id: schedule.id,
      scheduled_for: scheduledFor,
      status: "processing",
    })
    return new StepResponse<ClaimedRun, string | null>(
      {
        ...claim,
        claimed: true,
        run_id: run.id,
        cart: {
          schedule_id: schedule.id,
          customer_id: schedule.customer_id,
          region_id: schedule.region_id,
          sales_channel_id: schedule.sales_channel_id,
          items: schedule.items,
          shipping_address: schedule.shipping_address,
          billing_address: schedule.billing_address,
          shipping_option_id: schedule.shipping_option_id,
        },
      },
      run.id
    )
  },
  // The run stays, marked failed, so its date is never placed again: an order may already exist.
  async (runId, { container }) => {
    if (!runId) {
      return
    }
    const service = orderScheduleService(container)
    const [run] = await service.listOrderScheduleRuns({ id: runId })
    if (run?.status === "processing") {
      await service.updateOrderScheduleRuns({ id: runId, status: "failed", reason_code: "run_error" })
    }
  }
)

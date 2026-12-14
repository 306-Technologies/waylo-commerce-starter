import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { orderScheduleNotFound, orderScheduleService } from "../../../../../order-schedules/access"
import type { ListOrderScheduleRunsQuery } from "../../../../../schemas/order-schedules"
import { type OrderScheduleRun, toOrderScheduleRun } from "../../../../projections/order-schedule"

export async function GET(
  req: AuthenticatedMedusaRequest<unknown, ListOrderScheduleRunsQuery>,
  res: MedusaResponse<{ runs: OrderScheduleRun[]; count: number; limit: number; offset: number }>
) {
  const service = orderScheduleService(req.scope)
  const [schedule] = await service.listOrderSchedules({ id: req.params.id }, { select: ["id"] })
  if (!schedule) {
    throw orderScheduleNotFound(req.params.id)
  }
  const { skip = 0, take } = req.queryConfig.pagination
  const [runs, count] = await service.listAndCountOrderScheduleRuns(
    { schedule_id: schedule.id },
    { skip, take, order: { scheduled_for: "DESC" } }
  )
  res.status(200).json({
    runs: runs.map((run) => toOrderScheduleRun(run, true)),
    count,
    limit: take ?? runs.length,
    offset: skip,
  })
}

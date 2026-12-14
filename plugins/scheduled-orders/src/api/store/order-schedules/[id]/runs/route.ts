import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { orderScheduleService, retrieveOrderScheduleAccess } from "../../../../../order-schedules/access"
import type { ListOrderScheduleRunsQuery } from "../../../../../schemas/order-schedules"
import { type OrderScheduleRun, toOrderScheduleRun } from "../../../../projections/order-schedule"

export async function GET(
  req: AuthenticatedMedusaRequest<unknown, ListOrderScheduleRunsQuery>,
  res: MedusaResponse<{ runs: OrderScheduleRun[]; count: number; limit: number; offset: number }>
) {
  const { order_schedule, role } = await retrieveOrderScheduleAccess(req.scope, req.params.id, req.auth_context.actor_id)
  const { skip = 0, take } = req.queryConfig.pagination
  const [runs, count] = await orderScheduleService(req.scope).listAndCountOrderScheduleRuns(
    { schedule_id: order_schedule.id },
    { skip, take, order: { scheduled_for: "DESC" } }
  )
  res.status(200).json({
    runs: runs.map((run) => toOrderScheduleRun(run, role === "owner")),
    count,
    limit: take ?? runs.length,
    offset: skip,
  })
}

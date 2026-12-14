import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { orderScheduleNotFound, orderScheduleService } from "../../../../order-schedules/access"
import { type AdminOrderScheduleDetail, retrieveAdminOrderScheduleDetail } from "../../../projections/order-schedule"

export async function GET(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse<{ order_schedule: AdminOrderScheduleDetail }>
) {
  const [schedule] = await orderScheduleService(req.scope).listOrderSchedules({ id: req.params.id })
  if (!schedule) {
    throw orderScheduleNotFound(req.params.id)
  }
  res.status(200).json({ order_schedule: await retrieveAdminOrderScheduleDetail(req.scope, schedule) })
}

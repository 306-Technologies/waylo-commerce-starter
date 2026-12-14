import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { changeOrderScheduleStatusWorkflow } from "../../../../../workflows/change-order-schedule-status"
import { type AdminOrderSchedule, retrieveAdminOrderSchedule } from "../../../../projections/order-schedule"

export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse<{ order_schedule: AdminOrderSchedule }>) {
  const { result } = await changeOrderScheduleStatusWorkflow(req.scope).run({
    input: { id: req.params.id, customer_id: null, action: "resume" },
  })
  res.status(200).json({ order_schedule: await retrieveAdminOrderSchedule(req.scope, result) })
}

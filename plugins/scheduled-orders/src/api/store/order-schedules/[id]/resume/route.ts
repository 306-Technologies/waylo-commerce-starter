import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { changeOrderScheduleStatusWorkflow } from "../../../../../workflows/change-order-schedule-status"
import { type OrderSchedule, retrieveOrderScheduleSummary } from "../../../../projections/order-schedule"

export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse<{ order_schedule: OrderSchedule }>) {
  const customerId = req.auth_context.actor_id
  const { result } = await changeOrderScheduleStatusWorkflow(req.scope).run({
    input: { id: req.params.id, customer_id: customerId, action: "resume" },
  })
  res.status(200).json({ order_schedule: await retrieveOrderScheduleSummary(req.scope, result, customerId) })
}

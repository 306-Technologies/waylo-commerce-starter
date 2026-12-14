import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { retrieveOrderScheduleAccess } from "../../../../order-schedules/access"
import type { UpdateOrderSchedule } from "../../../../schemas/order-schedules"
import { changeOrderScheduleStatusWorkflow } from "../../../../workflows/change-order-schedule-status"
import { updateOrderScheduleWorkflow } from "../../../../workflows/update-order-schedule"
import {
  type OrderSchedule,
  type OrderScheduleDetail,
  retrieveOrderScheduleDetail,
  retrieveOrderScheduleSummary,
} from "../../../projections/order-schedule"

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse<{ order_schedule: OrderScheduleDetail }>) {
  const customerId = req.auth_context.actor_id
  const { order_schedule } = await retrieveOrderScheduleAccess(req.scope, req.params.id, customerId)
  res.status(200).json({ order_schedule: await retrieveOrderScheduleDetail(req.scope, order_schedule, customerId) })
}

export async function POST(
  req: AuthenticatedMedusaRequest<UpdateOrderSchedule>,
  res: MedusaResponse<{ order_schedule: OrderSchedule }>
) {
  const customerId = req.auth_context.actor_id
  const { result } = await updateOrderScheduleWorkflow(req.scope).run({
    input: { ...req.validatedBody, id: req.params.id, customer_id: customerId },
  })
  res.status(200).json({ order_schedule: await retrieveOrderScheduleSummary(req.scope, result, customerId) })
}

export async function DELETE(req: AuthenticatedMedusaRequest, res: MedusaResponse<{ order_schedule: OrderSchedule }>) {
  const customerId = req.auth_context.actor_id
  const { result } = await changeOrderScheduleStatusWorkflow(req.scope).run({
    input: { id: req.params.id, customer_id: customerId, action: "cancel" },
  })
  res.status(200).json({ order_schedule: await retrieveOrderScheduleSummary(req.scope, result, customerId) })
}

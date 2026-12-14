import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { getCompanyMembership } from "@waylo-commerce/company/membership"
import { orderScheduleService } from "../../../order-schedules/access"
import type { CreateOrderSchedule } from "../../../schemas/order-schedules"
import { createOrderScheduleWorkflow } from "../../../workflows/create-order-schedule"
import {
  listOrderScheduleSummaries,
  type OrderSchedule,
  retrieveOrderScheduleSummary,
} from "../../projections/order-schedule"

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse<{ order_schedules: OrderSchedule[] }>) {
  const customerId = req.auth_context.actor_id
  const service = orderScheduleService(req.scope)
  const membership = await getCompanyMembership(req.scope, customerId)
  const order = { order: { next_run_at: "ASC" as const, created_at: "DESC" as const } }
  const seesCompany = membership?.status === "active" && membership.permissions.includes("view_company_orders")
  const [own, company] = await Promise.all([
    service.listOrderSchedules({ customer_id: customerId }, order),
    seesCompany ? service.listOrderSchedules({ company_id: membership.company_id }, order) : [],
  ])
  const rows = [...own, ...company.filter((row) => row.customer_id !== customerId)]
  res.status(200).json({ order_schedules: await listOrderScheduleSummaries(req.scope, rows, customerId) })
}

export async function POST(
  req: AuthenticatedMedusaRequest<CreateOrderSchedule>,
  res: MedusaResponse<{ order_schedule: OrderSchedule }>
) {
  const customerId = req.auth_context.actor_id
  const { result } = await createOrderScheduleWorkflow(req.scope).run({
    input: { ...req.validatedBody, customer_id: customerId },
  })
  res.status(201).json({ order_schedule: await retrieveOrderScheduleSummary(req.scope, result, customerId) })
}

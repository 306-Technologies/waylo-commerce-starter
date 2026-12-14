import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import type { AdminListOrderSchedulesQuery } from "../../../schemas/order-schedules"
import {
  type AdminOrderSchedule,
  adminOrderScheduleFields,
  listAdminOrderSchedules,
  type OrderScheduleRecord,
} from "../../projections/order-schedule"

export async function GET(
  req: AuthenticatedMedusaRequest<unknown, AdminListOrderSchedulesQuery>,
  res: MedusaResponse<{ order_schedules: AdminOrderSchedule[]; count: number; limit: number; offset: number }>
) {
  const { skip = 0, take, order } = req.queryConfig.pagination
  const { status, customer_id, company_id } = req.validatedQuery
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data, metadata } = await query.graph({
    entity: "order_schedule",
    fields: adminOrderScheduleFields,
    filters: {
      ...(status ? { status } : {}),
      ...(customer_id ? { customer_id } : {}),
      ...(company_id ? { company_id } : {}),
    },
    pagination: { skip, take, order: order ?? { next_run_at: "ASC" } },
  })
  const rows: OrderScheduleRecord[] = data
  res.status(200).json({
    order_schedules: await listAdminOrderSchedules(req.scope, rows),
    count: metadata?.count ?? rows.length,
    limit: take ?? rows.length,
    offset: skip,
  })
}

import type { MedusaContainer } from "@medusajs/framework/types"
import { MedusaError } from "@medusajs/framework/utils"
import { assertCompanyPermission, getCompanyMembership } from "@waylo-commerce/company/membership"
import type { CompanyMembership } from "@waylo-commerce/types"
import { ORDER_SCHEDULE_MODULE } from "../modules/order-schedule"
import type OrderScheduleModuleService from "../modules/order-schedule/service"

export type OrderScheduleRow = Awaited<ReturnType<OrderScheduleModuleService["listOrderSchedules"]>>[number]
export type OrderScheduleRunRow = Awaited<ReturnType<OrderScheduleModuleService["listOrderScheduleRuns"]>>[number]

export type OrderScheduleRole = "owner" | "colleague"

export type OrderScheduleAccess = {
  order_schedule: OrderScheduleRow
  role: OrderScheduleRole
  membership: CompanyMembership | null
}

export const orderScheduleService = (container: MedusaContainer) =>
  container.resolve<OrderScheduleModuleService>(ORDER_SCHEDULE_MODULE)

// Colleagues see a schedule read-only, as they see the company's orders: active employees of the company it was made
// in, with `view_company_orders`.
export function orderScheduleRole(
  schedule: Pick<OrderScheduleRow, "customer_id" | "company_id">,
  customerId: string,
  membership: Pick<CompanyMembership, "company_id" | "status" | "permissions"> | null
): OrderScheduleRole | null {
  if (schedule.customer_id === customerId) {
    return "owner"
  }
  if (
    schedule.company_id &&
    membership?.status === "active" &&
    membership.company_id === schedule.company_id &&
    membership.permissions.includes("view_company_orders")
  ) {
    return "colleague"
  }
  return null
}

export function orderScheduleNotFound(id: string): MedusaError {
  return new MedusaError(MedusaError.Types.NOT_FOUND, `Order schedule with id ${id} was not found`)
}

export async function retrieveOrderScheduleAccess(
  container: MedusaContainer,
  id: string,
  customerId: string
): Promise<OrderScheduleAccess> {
  const [[schedule], membership] = await Promise.all([
    orderScheduleService(container).listOrderSchedules({ id }),
    getCompanyMembership(container, customerId),
  ])
  const role = schedule ? orderScheduleRole(schedule, customerId, membership) : null
  if (!schedule || !role) {
    throw orderScheduleNotFound(id)
  }
  return { order_schedule: schedule, role, membership }
}

export function assertOwner(access: OrderScheduleAccess): void {
  if (access.role !== "owner") {
    throw orderScheduleNotFound(access.order_schedule.id)
  }
}

// Placing orders for a company needs `shop` in an active company, as checkout does. Customers without a company
// schedule for themselves.
export function assertCanSchedule(membership: CompanyMembership | null): void {
  if (membership) {
    assertCompanyPermission(membership, { permission: "shop", requireActiveCompany: true })
  }
}

const assertCompanyPermission = jest.fn()

jest.mock("@waylo-commerce/company/membership", () => ({
  assertCompanyPermission: (...args: unknown[]) => assertCompanyPermission(...args),
  getCompanyMembership: jest.fn(),
}))

import type { CompanyMembership } from "@waylo-commerce/types"
import { assertCanSchedule, orderScheduleRole } from "../access"

const schedule = { customer_id: "cus_owner", company_id: "comp_1" }
const viewer = { company_id: "comp_1", status: "active" as const, permissions: ["view_company_orders" as const] }

describe("orderScheduleRole", () => {
  it("gives the owner access with or without a company", () => {
    expect(orderScheduleRole(schedule, "cus_owner", null)).toBe("owner")
    expect(orderScheduleRole({ ...schedule, company_id: null }, "cus_owner", null)).toBe("owner")
  })

  it("lets a colleague who can see company orders view it", () => {
    expect(orderScheduleRole(schedule, "cus_other", viewer)).toBe("colleague")
  })

  it("hides it from colleagues without view_company_orders", () => {
    expect(orderScheduleRole(schedule, "cus_other", { ...viewer, permissions: [] })).toBeNull()
  })

  it("hides it from another company, inactive employees and personal schedules", () => {
    expect(orderScheduleRole(schedule, "cus_other", { ...viewer, company_id: "comp_2" })).toBeNull()
    expect(orderScheduleRole(schedule, "cus_other", { ...viewer, status: "invited" })).toBeNull()
    expect(orderScheduleRole({ ...schedule, company_id: null }, "cus_other", viewer)).toBeNull()
    expect(orderScheduleRole(schedule, "cus_other", null)).toBeNull()
  })
})

describe("assertCanSchedule", () => {
  beforeEach(() => assertCompanyPermission.mockReset())

  it("lets customers without a company schedule for themselves", () => {
    assertCanSchedule(null)
    expect(assertCompanyPermission).not.toHaveBeenCalled()
  })

  it("needs shop in an active company for company members", () => {
    const membership: CompanyMembership = {
      company_id: "comp_1",
      employee_id: "emp_1",
      role: "viewer",
      status: "active",
      company_status: "active",
      permissions: [],
    }
    assertCanSchedule(membership)
    expect(assertCompanyPermission).toHaveBeenCalledWith(membership, {
      permission: "shop",
      requireActiveCompany: true,
    })
  })
})

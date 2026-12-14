const getCompanyMembership = jest.fn()
const createRun = jest.fn()

jest.mock("@waylo-commerce/company/membership", () => ({
  assertCompanyPermission: jest.fn(),
  getCompanyMembership: (...args: unknown[]) => getCompanyMembership(...args),
}))
jest.mock("../../../../workflows/create-order-schedule", () => ({
  createOrderScheduleWorkflow: () => ({ run: createRun }),
}))

import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import type { CreateOrderSchedule } from "../../../../schemas/order-schedules"
import { GET, POST } from "../route"

const schedule = (id: string, customerId: string) => ({
  id,
  customer_id: customerId,
  company_id: "comp_1",
  name: id,
  status: "active",
  frequency: "weekly",
  region_id: "reg_1",
  currency_code: "eur",
  items: [{ variant_id: "var_1", quantity: 2 }],
  shipping_address: null,
  billing_address: null,
  shipping_option_id: null,
  next_run_at: "2027-01-05T08:00:00.000Z",
  ends_at: null,
  last_run_at: null,
  created_at: "2026-11-02T09:00:00.000Z",
  updated_at: "2026-11-02T09:00:00.000Z",
})

const setup = (rows: Record<string, ReturnType<typeof schedule>[]>) => {
  const listOrderSchedules = jest.fn(({ customer_id, company_id }: { customer_id?: string; company_id?: string }) =>
    Promise.resolve(customer_id ? (rows[customer_id] ?? []) : (rows[company_id ?? ""] ?? []))
  )
  const graph = jest.fn(() => Promise.resolve({ data: [] }))
  const services: Record<string, unknown> = { scheduledOrder: { listOrderSchedules }, query: { graph } }
  const json = jest.fn()
  const res = { status: jest.fn(() => ({ json })) } as unknown as MedusaResponse
  return { scope: { resolve: (key: string) => services[key] }, listOrderSchedules, res, json }
}

const request = <Body = unknown>(scope: unknown, body?: Body) =>
  ({ scope, auth_context: { actor_id: "cus_1" }, validatedBody: body }) as unknown as AuthenticatedMedusaRequest<Body>

describe("GET /store/order-schedules", () => {
  beforeEach(() => getCompanyMembership.mockReset())

  it("lists only the buyer's own schedules without view_company_orders", async () => {
    getCompanyMembership.mockResolvedValue({ company_id: "comp_1", status: "active", permissions: ["shop"] })
    const { scope, listOrderSchedules, res, json } = setup({ cus_1: [schedule("osch_own", "cus_1")] })

    await GET(request(scope), res)

    expect(listOrderSchedules).toHaveBeenCalledTimes(1)
    expect(json.mock.calls[0][0].order_schedules.map((row: { id: string }) => row.id)).toEqual(["osch_own"])
  })

  it("adds colleagues' schedules for a buyer who sees company orders, without repeating their own", async () => {
    getCompanyMembership.mockResolvedValue({
      company_id: "comp_1",
      status: "active",
      permissions: ["view_company_orders"],
    })
    const own = schedule("osch_own", "cus_1")
    const { scope, res, json } = setup({ cus_1: [own], comp_1: [own, schedule("osch_colleague", "cus_2")] })

    await GET(request(scope), res)

    expect(json.mock.calls[0][0].order_schedules.map((row: { id: string; is_owner: boolean }) => [row.id, row.is_owner])).toEqual([
      ["osch_own", true],
      ["osch_colleague", false],
    ])
  })
})

describe("POST /store/order-schedules", () => {
  it("passes the signed-in customer, never one from the body, and answers 201", async () => {
    createRun.mockResolvedValue({ result: schedule("osch_new", "cus_1") })
    const { scope, res } = setup({})
    const body: CreateOrderSchedule = {
      cart_id: "cart_1",
      name: "Restock",
      frequency: "weekly",
      next_run_at: "2027-01-05T08:00:00.000Z",
    }

    await POST(request(scope, body), res)

    expect(createRun).toHaveBeenCalledWith({ input: { ...body, customer_id: "cus_1" } })
    expect(res.status).toHaveBeenCalledWith(201)
  })
})

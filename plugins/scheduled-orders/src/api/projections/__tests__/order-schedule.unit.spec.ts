import type { MedusaContainer } from "@medusajs/framework/types"
import {
  listAdminOrderSchedules,
  listOrderScheduleSummaries,
  type OrderScheduleRecord,
  retrieveOrderScheduleDetail,
  toOrderScheduleRun,
} from "../order-schedule"

const row = (overrides: Partial<OrderScheduleRecord>): OrderScheduleRecord => ({
  id: "osch_1",
  customer_id: "cus_1",
  company_id: "comp_1",
  name: "Monthly restock",
  status: "active",
  frequency: "monthly",
  region_id: "reg_1",
  currency_code: "eur",
  items: [
    { variant_id: "var_1", quantity: 24 },
    { variant_id: "var_gone", quantity: 6 },
  ],
  shipping_address: null,
  billing_address: null,
  shipping_option_id: null,
  next_run_at: new Date("2027-01-05T08:00:00.000Z"),
  ends_at: null,
  last_run_at: "2026-12-05T08:00:00.000Z",
  created_at: new Date("2026-11-02T09:00:00.000Z"),
  updated_at: new Date("2026-12-05T08:00:03.000Z"),
  ...overrides,
})

const containerWith = (data: Record<string, unknown[]>) => {
  const graph = jest.fn(({ entity }: { entity: string }) => Promise.resolve({ data: data[entity] ?? [] }))
  return { container: { resolve: () => ({ graph }) } as unknown as MedusaContainer, graph }
}

const sam = { id: "cus_1", first_name: "Sam", last_name: "Park", email: "sam@example.com" }

describe("listOrderScheduleSummaries", () => {
  it("returns nothing without querying when there are no rows", async () => {
    const { container, graph } = containerWith({})
    expect(await listOrderScheduleSummaries(container, [], "cus_1")).toEqual([])
    expect(graph).not.toHaveBeenCalled()
  })

  it("maps counts, dates and who owns it, without the owner's email", async () => {
    const { container } = containerWith({ customer: [sam] })
    const [own, colleagues] = await listOrderScheduleSummaries(
      container,
      [row({}), row({ id: "osch_2", customer_id: "cus_2" })],
      "cus_1"
    )
    expect(own).toEqual({
      id: "osch_1",
      name: "Monthly restock",
      status: "active",
      frequency: "monthly",
      is_owner: true,
      owner: { customer_id: "cus_1", first_name: "Sam", last_name: "Park" },
      company_id: "comp_1",
      region_id: "reg_1",
      currency_code: "eur",
      line_count: 2,
      item_count: 30,
      next_run_at: "2027-01-05T08:00:00.000Z",
      ends_at: null,
      last_run_at: "2026-12-05T08:00:00.000Z",
      created_at: "2026-11-02T09:00:00.000Z",
      updated_at: "2026-12-05T08:00:03.000Z",
    })
    expect(colleagues).toMatchObject({
      is_owner: false,
      owner: { customer_id: "cus_2", first_name: null, last_name: null },
    })
  })
})

describe("retrieveOrderScheduleDetail", () => {
  it("reads product details from the variants and keeps deleted ones by id", async () => {
    const { container } = containerWith({
      customer: [sam],
      variant: [
        {
          id: "var_1",
          sku: "TOWEL-12",
          title: "Pack of 12",
          product: { id: "prod_1", handle: "shop-towel", title: "Shop towel", thumbnail: null },
        },
      ],
      shipping_option: [{ id: "so_1", name: "Standard delivery" }],
    })

    const detail = await retrieveOrderScheduleDetail(container, row({ shipping_option_id: "so_1" }), "cus_1")

    expect(detail.items).toEqual([
      {
        variant_id: "var_1",
        quantity: 24,
        product_id: "prod_1",
        product_handle: "shop-towel",
        sku: "TOWEL-12",
        title: "Shop towel",
        variant_title: "Pack of 12",
        thumbnail: null,
      },
      {
        variant_id: "var_gone",
        quantity: 6,
        product_id: null,
        product_handle: null,
        sku: null,
        title: null,
        variant_title: null,
        thumbnail: null,
      },
    ])
    expect(detail.shipping_option).toEqual({ id: "so_1", name: "Standard delivery" })
  })
})

describe("toOrderScheduleRun", () => {
  const run = {
    id: "oschrun_1",
    scheduled_for: new Date("2026-12-05T08:00:00.000Z"),
    status: "needs_checkout" as const,
    cart_id: "cart_1",
    order_id: null,
    reason_code: "net_terms_required",
    created_at: new Date("2026-12-05T08:00:02.000Z"),
    updated_at: "2026-12-05T08:00:03.000Z",
  }

  it("shows the run's cart to its owner only", () => {
    expect(toOrderScheduleRun(run, true)).toMatchObject({ cart_id: "cart_1", reason_code: "net_terms_required" })
    expect(toOrderScheduleRun(run, false).cart_id).toBeNull()
  })
})

describe("listAdminOrderSchedules", () => {
  it("adds the owner's email and the company name", async () => {
    const { container } = containerWith({ customer: [sam], company: [{ id: "comp_1", name: "Northwind Supply" }] })
    const [schedule] = await listAdminOrderSchedules(container, [row({})])
    expect(schedule).toMatchObject({
      owner: { customer_id: "cus_1", email: "sam@example.com" },
      company: { id: "comp_1", name: "Northwind Supply" },
    })
  })

  it("has no company for a customer's own schedule", async () => {
    const { container, graph } = containerWith({ customer: [sam] })
    const [schedule] = await listAdminOrderSchedules(container, [row({ company_id: null })])
    expect(schedule.company).toBeNull()
    expect(graph).not.toHaveBeenCalledWith(expect.objectContaining({ entity: "company" }))
  })
})

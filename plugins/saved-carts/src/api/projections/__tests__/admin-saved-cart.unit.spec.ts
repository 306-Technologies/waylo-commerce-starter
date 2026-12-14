import type { MedusaContainer } from "@medusajs/framework/types"
import type { SavedCartRow } from "../../../saved-carts/access"
import { listAdminSavedCarts, retrieveAdminSavedCartDetail } from "../saved-cart"

const row = (overrides: Partial<SavedCartRow>): SavedCartRow =>
  ({
    id: "scart_1",
    cart_id: "cart_1",
    customer_id: "cus_1",
    company_id: "comp_1",
    name: "Restock",
    shared: false,
    created_at: new Date("2026-11-02T09:00:00.000Z"),
    updated_at: new Date("2026-11-20T14:12:00.000Z"),
    deleted_at: null,
    ...overrides,
  }) as SavedCartRow

const containerWith = (carts: unknown[], customers: unknown[], companies: unknown[] = []) => {
  const data: Record<string, unknown[]> = { cart: carts, customer: customers, company: companies }
  const graph = jest.fn(({ entity }: { entity: string }) => Promise.resolve({ data: data[entity] ?? [] }))
  return { container: { resolve: () => ({ graph }) } as unknown as MedusaContainer, graph }
}

describe("listAdminSavedCarts", () => {
  it("returns nothing without querying when there are no rows", async () => {
    const { container, graph } = containerWith([], [])
    expect(await listAdminSavedCarts(container, [])).toEqual([])
    expect(graph).not.toHaveBeenCalled()
  })

  it("maps private, shared and checked-out carts with their owner", async () => {
    const { container } = containerWith(
      [
        {
          id: "cart_1",
          currency_code: "eur",
          completed_at: null,
          items: [
            { id: "i1", quantity: 10 },
            { id: "i2", quantity: "20" },
          ],
        },
        { id: "cart_2", currency_code: "eur", completed_at: "2026-11-21T10:00:00.000Z", items: [] },
      ],
      [{ id: "cus_1", first_name: "Sam", last_name: "Park", email: "sam@example.com" }]
    )

    const [open, checkedOut] = await listAdminSavedCarts(container, [
      row({ shared: true }),
      row({ id: "scart_2", cart_id: "cart_2" }),
    ])

    expect(open).toMatchObject({
      id: "scart_1",
      shared: true,
      owner: { customer_id: "cus_1", first_name: "Sam", last_name: "Park", email: "sam@example.com" },
      line_count: 2,
      item_count: 30,
      checked_out_at: null,
      updated_at: "2026-11-20T14:12:00.000Z",
    })
    expect(checkedOut).toMatchObject({ id: "scart_2", shared: false, checked_out_at: "2026-11-21T10:00:00.000Z" })
  })

  it("keeps a row whose cart or owner is gone", async () => {
    const { container } = containerWith([], [])
    const [savedCart] = await listAdminSavedCarts(container, [row({})])
    expect(savedCart).toMatchObject({
      currency_code: "",
      line_count: 0,
      item_count: 0,
      owner: { customer_id: "cus_1", first_name: null, last_name: null, email: null },
    })
  })
})

describe("retrieveAdminSavedCartDetail", () => {
  it("returns the lines with their subtotals and the company", async () => {
    const { container } = containerWith(
      [
        {
          id: "cart_1",
          currency_code: "eur",
          completed_at: null,
          items: [
            {
              id: "i1",
              product_id: "prod_1",
              variant_id: "var_1",
              variant_sku: "CLN-500",
              title: "500 ml",
              product_title: "Surface cleaner",
              variant_title: "500 ml",
              thumbnail: null,
              quantity: "24",
              unit_price: "4.5",
            },
          ],
        },
      ],
      [{ id: "cus_1", first_name: "Sam", last_name: "Park", email: "sam@example.com" }],
      [{ id: "comp_1", name: "Northwind Supply" }]
    )

    const detail = await retrieveAdminSavedCartDetail(container, row({}))

    expect(detail.company).toEqual({ id: "comp_1", name: "Northwind Supply" })
    expect(detail.items).toEqual([
      {
        id: "i1",
        product_id: "prod_1",
        variant_id: "var_1",
        sku: "CLN-500",
        title: "Surface cleaner",
        variant_title: "500 ml",
        thumbnail: null,
        quantity: 24,
        unit_price: 4.5,
        subtotal: 108,
      },
    ])
    expect(detail.item_subtotal).toBe(108)
  })

  it("has no company or items when they are gone", async () => {
    const { container } = containerWith([], [])
    const detail = await retrieveAdminSavedCartDetail(container, row({ company_id: null }))
    expect(detail).toMatchObject({ company: null, items: [], item_subtotal: 0 })
  })
})

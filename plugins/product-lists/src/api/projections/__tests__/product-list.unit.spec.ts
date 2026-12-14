import type { MedusaContainer } from "@medusajs/framework/types"
import type { ProductListRow } from "../../../product-lists/access"
import { listAdminProductLists, listProductListSummaries, retrieveProductListDetail } from "../product-list"

const row = (overrides: Partial<ProductListRow>): ProductListRow =>
  ({
    id: "plist_1",
    customer_id: "cus_1",
    company_id: "comp_1",
    name: "Cleaning",
    shared: false,
    created_at: new Date("2026-11-02T09:00:00.000Z"),
    updated_at: new Date("2026-11-20T14:12:00.000Z"),
    deleted_at: null,
    ...overrides,
  }) as ProductListRow

const containerWith = (items: unknown[], customers: unknown[]) => {
  const data: Record<string, unknown[]> = { product_list_item: items, customer: customers }
  const graph = jest.fn(({ entity }: { entity: string }) => Promise.resolve({ data: data[entity] ?? [] }))
  return { container: { resolve: () => ({ graph }) } as unknown as MedusaContainer, graph }
}

describe("listProductListSummaries", () => {
  it("returns nothing without querying when there are no rows", async () => {
    const { container, graph } = containerWith([], [])
    expect(await listProductListSummaries(container, [], "cus_1")).toEqual([])
    expect(graph).not.toHaveBeenCalled()
  })

  it("counts each list's items and names its owner", async () => {
    const { container } = containerWith(
      [
        { id: "i1", list_id: "plist_1" },
        { id: "i2", list_id: "plist_1" },
        { id: "i3", list_id: "plist_2" },
      ],
      [{ id: "cus_1", first_name: "Sam", last_name: "Park" }]
    )

    const [own, colleagues] = await listProductListSummaries(
      container,
      [row({}), row({ id: "plist_2", customer_id: "cus_2", shared: true })],
      "cus_1"
    )

    expect(own).toEqual({
      id: "plist_1",
      name: "Cleaning",
      shared: false,
      is_owner: true,
      owner: { customer_id: "cus_1", first_name: "Sam", last_name: "Park" },
      company_id: "comp_1",
      item_count: 2,
      created_at: "2026-11-02T09:00:00.000Z",
      updated_at: "2026-11-20T14:12:00.000Z",
    })
    expect(colleagues).toMatchObject({
      id: "plist_2",
      is_owner: false,
      item_count: 1,
      owner: { customer_id: "cus_2", first_name: null, last_name: null },
    })
  })
})

describe("retrieveProductListDetail", () => {
  it("maps items with their variant and product, and marks gone or unpublished ones unavailable", async () => {
    const { container, graph } = containerWith(
      [
        {
          id: "i1",
          variant_id: "var_1",
          product_id: "prod_1",
          quantity: "24",
          note: "Blue",
          product_variant: {
            title: "Pack of 12",
            sku: "TOWEL-12",
            product: { title: "Shop towel", handle: "shop-towel", thumbnail: "towel.png", status: "published" },
          },
        },
        {
          id: "i2",
          variant_id: "var_2",
          product_id: "prod_2",
          quantity: 1,
          note: null,
          product_variant: { title: "Default", sku: null, product: { title: "Mop", handle: "mop", thumbnail: null, status: "draft" } },
        },
        { id: "i3", variant_id: "var_gone", product_id: "prod_gone", quantity: 2, note: null, product_variant: null },
      ],
      []
    )

    const detail = await retrieveProductListDetail(container, row({}), "cus_2")

    expect(graph).toHaveBeenCalledWith(
      expect.objectContaining({ entity: "product_list_item", filters: { list_id: "plist_1" } })
    )
    expect(detail).toMatchObject({ is_owner: false, item_count: 3 })
    expect(detail.items).toEqual([
      {
        id: "i1",
        variant_id: "var_1",
        product_id: "prod_1",
        product_handle: "shop-towel",
        title: "Shop towel",
        variant_title: "Pack of 12",
        sku: "TOWEL-12",
        thumbnail: "towel.png",
        quantity: 24,
        note: "Blue",
        available: true,
      },
      expect.objectContaining({ id: "i2", title: "Mop", available: false }),
      {
        id: "i3",
        variant_id: "var_gone",
        product_id: "prod_gone",
        product_handle: null,
        title: null,
        variant_title: null,
        sku: null,
        thumbnail: null,
        quantity: 2,
        note: null,
        available: false,
      },
    ])
  })
})

describe("listAdminProductLists", () => {
  it("maps lists with their item counts", async () => {
    const { container } = containerWith([{ id: "i1", list_id: "plist_1" }], [])
    expect(await listAdminProductLists(container, [row({ shared: true })])).toEqual([
      {
        id: "plist_1",
        name: "Cleaning",
        shared: true,
        company_id: "comp_1",
        item_count: 1,
        created_at: "2026-11-02T09:00:00.000Z",
        updated_at: "2026-11-20T14:12:00.000Z",
      },
    ])
  })
})

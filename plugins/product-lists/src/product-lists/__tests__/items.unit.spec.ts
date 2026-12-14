import { MAX_PRODUCT_LIST_ITEMS, planItemChanges } from "../items"

const products = new Map([
  ["var_1", "prod_1"],
  ["var_2", "prod_1"],
  ["var_3", "prod_2"],
])

describe("planItemChanges", () => {
  it("creates new variants and sets the quantity of ones already in the list", () => {
    expect(
      planItemChanges(
        [
          { variant_id: "var_1", quantity: 12 },
          { variant_id: "var_3", quantity: 2, note: "Blue" },
        ],
        [{ id: "plitem_1", variant_id: "var_1" }],
        products
      )
    ).toEqual({
      create: [{ variant_id: "var_3", product_id: "prod_2", quantity: 2, note: "Blue" }],
      update: [{ id: "plitem_1", quantity: 12 }],
    })
  })

  it("changes the note of an existing item only when one is sent, and clears it with an empty one", () => {
    const existing = [{ id: "plitem_1", variant_id: "var_1" }]
    expect(planItemChanges([{ variant_id: "var_1", quantity: 1, note: "" }], existing, products).update).toEqual([
      { id: "plitem_1", quantity: 1, note: null },
    ])
  })

  it("counts a variant sent twice once, with its last values", () => {
    expect(
      planItemChanges(
        [
          { variant_id: "var_2", quantity: 1 },
          { variant_id: "var_2", quantity: 5 },
        ],
        [],
        products
      ).create
    ).toEqual([{ variant_id: "var_2", product_id: "prod_1", quantity: 5, note: null }])
  })

  it("refuses unknown variants", () => {
    expect(() => planItemChanges([{ variant_id: "var_gone", quantity: 1 }], [], products)).toThrow(
      "Variants with ids var_gone were not found"
    )
  })

  it("refuses to grow a list past its limit, but still updates a full one", () => {
    const full = Array.from({ length: MAX_PRODUCT_LIST_ITEMS }, (_, index) => ({
      id: `plitem_${index}`,
      variant_id: index === 0 ? "var_1" : `var_x${index}`,
    }))
    expect(() => planItemChanges([{ variant_id: "var_2", quantity: 1 }], full, products)).toThrow(
      `A product list can hold up to ${MAX_PRODUCT_LIST_ITEMS} items`
    )
    expect(planItemChanges([{ variant_id: "var_1", quantity: 3 }], full, products).update).toHaveLength(1)
  })
})

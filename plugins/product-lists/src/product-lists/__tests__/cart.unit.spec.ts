import { planCartAdd, selectItems } from "../cart"

const items = [
  { id: "plitem_1", variant_id: "var_1", quantity: 12 },
  { id: "plitem_2", variant_id: "var_2", quantity: 3 },
  { id: "plitem_3", variant_id: "var_gone", quantity: 1 },
]

describe("selectItems", () => {
  it("takes the whole list without a selection", () => {
    expect(selectItems(items, undefined)).toEqual(items)
  })

  it("takes the selected items once, in the order asked", () => {
    expect(selectItems(items, ["plitem_2", "plitem_1", "plitem_2"]).map(({ id }) => id)).toEqual([
      "plitem_2",
      "plitem_1",
    ])
  })

  it("refuses items of another list", () => {
    expect(() => selectItems(items, ["plitem_1", "plitem_x"])).toThrow(
      "Product list items with ids plitem_x are not in this list"
    )
  })
})

describe("planCartAdd", () => {
  it("adds sellable variants at their list quantity and reports the rest as unavailable", () => {
    expect(planCartAdd(items, new Set(["var_1", "var_2"]))).toEqual({
      items: [
        { variant_id: "var_1", quantity: 12 },
        { variant_id: "var_2", quantity: 3 },
      ],
      results: [
        { item_id: "plitem_1", variant_id: "var_1", quantity: 12, status: "added" },
        { item_id: "plitem_2", variant_id: "var_2", quantity: 3, status: "added" },
        { item_id: "plitem_3", variant_id: "var_gone", quantity: 1, status: "unavailable" },
      ],
    })
  })

  it("adds nothing when no variant is sold", () => {
    expect(planCartAdd(items, new Set()).items).toEqual([])
  })
})

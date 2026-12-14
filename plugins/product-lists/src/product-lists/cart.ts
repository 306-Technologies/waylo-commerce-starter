import { MedusaError } from "@medusajs/framework/utils"
import type { StoreApiComponents } from "@waylo-commerce/types"

export type ProductListCartResult = StoreApiComponents["schemas"]["ProductListCartResult"]

export type ListItem = { id: string; variant_id: string; quantity: number }

export type CartAdd = { items: { variant_id: string; quantity: number }[]; results: ProductListCartResult[] }

export function selectItems(items: ListItem[], itemIds: string[] | undefined): ListItem[] {
  if (!itemIds) {
    return items
  }
  const byId = new Map(items.map((item) => [item.id, item]))
  const missing = itemIds.filter((id) => !byId.has(id))
  if (missing.length) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `Product list items with ids ${missing.join(", ")} are not in this list`
    )
  }
  return [...new Set(itemIds)].flatMap((id) => byId.get(id) ?? [])
}

// Items whose variant is no longer sold are reported instead of failing the whole add.
export function planCartAdd(items: ListItem[], sellable: Set<string>): CartAdd {
  const results = items.map(
    (item): ProductListCartResult => ({
      item_id: item.id,
      variant_id: item.variant_id,
      quantity: item.quantity,
      status: sellable.has(item.variant_id) ? "added" : "unavailable",
    })
  )
  return {
    items: results
      .filter((result) => result.status === "added")
      .map(({ variant_id, quantity }) => ({ variant_id, quantity })),
    results,
  }
}

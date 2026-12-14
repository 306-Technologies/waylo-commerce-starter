import { MedusaError } from "@medusajs/framework/utils"

export const MAX_PRODUCT_LIST_ITEMS = 500

export type ItemInput = { variant_id: string; quantity: number; note?: string | null }

export type ExistingItem = { id: string; variant_id: string }

export type ItemChanges = {
  create: { variant_id: string; product_id: string; quantity: number; note: string | null }[]
  update: { id: string; quantity: number; note?: string | null }[]
}

// A variant already in the list takes the new quantity, and the note only when one is sent. A variant sent twice
// counts once, with its last values.
export function planItemChanges(
  inputs: ItemInput[],
  existing: ExistingItem[],
  productIds: Map<string, string>
): ItemChanges {
  const latest = new Map(inputs.map((input) => [input.variant_id, input]))
  const unknown = [...latest.keys()].filter((variantId) => !productIds.has(variantId))
  if (unknown.length) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, `Variants with ids ${unknown.join(", ")} were not found`)
  }
  const current = new Map(existing.map((item) => [item.variant_id, item.id]))
  const changes: ItemChanges = { create: [], update: [] }
  for (const input of latest.values()) {
    const id = current.get(input.variant_id)
    if (id) {
      changes.update.push({
        id,
        quantity: input.quantity,
        ...(input.note !== undefined ? { note: input.note || null } : {}),
      })
    } else {
      changes.create.push({
        variant_id: input.variant_id,
        product_id: productIds.get(input.variant_id) ?? "",
        quantity: input.quantity,
        note: input.note || null,
      })
    }
  }
  if (existing.length + changes.create.length > MAX_PRODUCT_LIST_ITEMS) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `A product list can hold up to ${MAX_PRODUCT_LIST_ITEMS} items`
    )
  }
  return changes
}

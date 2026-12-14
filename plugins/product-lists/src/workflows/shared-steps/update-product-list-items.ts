import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { productListService } from "../../product-lists/access"

export type ProductListItemUpdate = { id: string; quantity?: number; note?: string | null }

type Previous = { id: string; quantity: number; note: string | null }

export const updateProductListItemsStep = createStep(
  "update-product-list-items",
  async (updates: ProductListItemUpdate[], { container }) => {
    if (!updates.length) {
      return new StepResponse<string[], Previous[]>([], [])
    }
    const service = productListService(container)
    const previous = await service.listProductListItems({ id: updates.map(({ id }) => id) })
    await service.updateProductListItems(updates)
    return new StepResponse<string[], Previous[]>(
      updates.map(({ id }) => id),
      previous.map(({ id, quantity, note }) => ({ id, quantity, note }))
    )
  },
  async (previous, { container }) => {
    if (previous?.length) {
      await productListService(container).updateProductListItems(previous)
    }
  }
)

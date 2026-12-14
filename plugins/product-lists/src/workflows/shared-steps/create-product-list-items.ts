import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { productListService } from "../../product-lists/access"

export type NewProductListItem = {
  list_id: string
  variant_id: string
  product_id: string
  quantity: number
  note: string | null
}

export const createProductListItemsStep = createStep(
  "create-product-list-items",
  async (items: NewProductListItem[], { container }) => {
    if (!items.length) {
      return new StepResponse<string[], string[]>([], [])
    }
    const created = await productListService(container).createProductListItems(items)
    const ids = created.map(({ id }) => id)
    return new StepResponse<string[], string[]>(ids, ids)
  },
  async (ids, { container }) => {
    if (ids?.length) {
      await productListService(container).deleteProductListItems(ids)
    }
  }
)

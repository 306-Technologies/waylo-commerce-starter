import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { productListService } from "../../../product-lists/access"

export const deleteProductListItemStep = createStep(
  "delete-product-list-item",
  async (id: string, { container }) => {
    await productListService(container).softDeleteProductListItems(id)
    return new StepResponse(id, id)
  },
  async (id, { container }) => {
    if (id) {
      await productListService(container).restoreProductListItems(id)
    }
  }
)

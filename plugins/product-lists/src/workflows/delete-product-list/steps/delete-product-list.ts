import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { productListService } from "../../../product-lists/access"

// Soft deletes the list and, through the model's cascade, its items.
export const deleteProductListStep = createStep(
  "delete-product-list",
  async (id: string, { container }) => {
    await productListService(container).softDeleteProductLists(id)
    return new StepResponse(id, id)
  },
  async (id, { container }) => {
    if (id) {
      await productListService(container).restoreProductLists(id)
    }
  }
)

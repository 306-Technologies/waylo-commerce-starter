import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { productListService, type ProductListRow } from "../../product-lists/access"

export type NewProductList = { customer_id: string; company_id: string | null; name: string }

export const createProductListStep = createStep(
  "create-product-list",
  async (input: NewProductList, { container }) => {
    const created = await productListService(container).createProductLists({ ...input, shared: false })
    return new StepResponse<ProductListRow, string>(created, created.id)
  },
  async (id, { container }) => {
    if (id) {
      await productListService(container).deleteProductLists(id)
    }
  }
)

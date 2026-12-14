import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { productListNotFound, productListService, type ProductListRow } from "../../../product-lists/access"
import type { ProductListUpdate } from "./plan-product-list-update"

type Previous = { id: string; name: string; shared: boolean; company_id: string | null }

export const updateProductListStep = createStep(
  "update-product-list",
  async (input: ProductListUpdate, { container }) => {
    const service = productListService(container)
    const [previous] = await service.listProductLists({ id: input.id })
    if (!previous) {
      throw productListNotFound(input.id)
    }
    const updated = await service.updateProductLists(input)
    return new StepResponse<ProductListRow, Previous>(updated, {
      id: previous.id,
      name: previous.name,
      shared: previous.shared,
      company_id: previous.company_id,
    })
  },
  async (previous, { container }) => {
    if (previous) {
      await productListService(container).updateProductLists(previous)
    }
  }
)

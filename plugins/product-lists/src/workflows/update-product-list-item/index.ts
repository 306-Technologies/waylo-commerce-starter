import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { resolveProductListItemStep } from "../shared-steps/resolve-product-list-item"
import { updateProductListItemsStep } from "../shared-steps/update-product-list-items"

export type UpdateProductListItemInput = {
  id: string
  item_id: string
  customer_id: string
  quantity?: number
  note?: string | null
}

// Changes the quantity or note of an item in the owner's list.
export const updateProductListItemWorkflow = createWorkflow(
  "update-product-list-item",
  function (input: UpdateProductListItemInput) {
    const resolved = resolveProductListItemStep(
      transform({ input }, ({ input }) => ({ id: input.id, item_id: input.item_id, customer_id: input.customer_id }))
    )
    updateProductListItemsStep(
      transform({ input, resolved }, ({ input, resolved }) => [
        {
          id: resolved.item_id,
          ...(input.quantity !== undefined ? { quantity: input.quantity } : {}),
          ...(input.note !== undefined ? { note: input.note || null } : {}),
        },
      ])
    )
    return new WorkflowResponse(transform({ resolved }, ({ resolved }) => resolved.product_list))
  }
)

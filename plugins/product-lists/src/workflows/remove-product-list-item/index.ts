import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import {
  type ResolveProductListItemInput,
  resolveProductListItemStep,
} from "../shared-steps/resolve-product-list-item"
import { deleteProductListItemStep } from "./steps/delete-product-list-item"

// Removes an item from the owner's product list.
export const removeProductListItemWorkflow = createWorkflow(
  "remove-product-list-item",
  function (input: ResolveProductListItemInput) {
    const resolved = resolveProductListItemStep(input)
    deleteProductListItemStep(transform({ resolved }, ({ resolved }) => resolved.item_id))
    return new WorkflowResponse(transform({ resolved }, ({ resolved }) => resolved.product_list))
  }
)

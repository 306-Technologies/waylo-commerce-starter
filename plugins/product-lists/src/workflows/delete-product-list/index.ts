import { createWorkflow, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { type AssertProductListOwnerInput, assertProductListOwnerStep } from "./steps/assert-product-list-owner"
import { deleteProductListStep } from "./steps/delete-product-list"

// Deletes the owner's product list with its items. Colleagues who saw it shared no longer do.
export const deleteProductListWorkflow = createWorkflow(
  "delete-product-list",
  function (input: AssertProductListOwnerInput) {
    const id = assertProductListOwnerStep(input)
    return new WorkflowResponse(deleteProductListStep(id))
  }
)

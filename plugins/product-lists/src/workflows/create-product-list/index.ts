import { createWorkflow, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { createProductListStep } from "../shared-steps/create-product-list"
import { type ResolveNewProductListInput, resolveNewProductListStep } from "./steps/resolve-new-product-list"

// Starts an empty, private product list for the buyer, in the company they belong to, so it can be shared later.
export const createProductListWorkflow = createWorkflow(
  "create-product-list",
  function (input: ResolveNewProductListInput) {
    const productList = resolveNewProductListStep(input)
    return new WorkflowResponse(createProductListStep(productList))
  }
)

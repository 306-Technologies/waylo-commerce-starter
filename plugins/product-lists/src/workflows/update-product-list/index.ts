import { createWorkflow, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { type PlanProductListUpdateInput, planProductListUpdateStep } from "./steps/plan-product-list-update"
import { updateProductListStep } from "./steps/update-product-list"

// Renames a product list, or shares it with the owner's company or stops sharing it. Owner only.
export const updateProductListWorkflow = createWorkflow(
  "update-product-list",
  function (input: PlanProductListUpdateInput) {
    const update = planProductListUpdateStep(input)
    return new WorkflowResponse(updateProductListStep(update))
  }
)

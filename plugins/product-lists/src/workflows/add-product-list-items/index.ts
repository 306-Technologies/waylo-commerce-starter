import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { createProductListItemsStep } from "../shared-steps/create-product-list-items"
import { updateProductListItemsStep } from "../shared-steps/update-product-list-items"
import { type PlanProductListItemsInput, planProductListItemsStep } from "./steps/plan-product-list-items"

// Adds variants to a product list, or sets the quantity of ones already in it, so adding from the product page twice
// never makes two lines.
export const addProductListItemsWorkflow = createWorkflow(
  "add-product-list-items",
  function (input: PlanProductListItemsInput) {
    const plan = planProductListItemsStep(input)
    createProductListItemsStep(
      transform({ plan }, ({ plan }) => plan.create.map((item) => ({ ...item, list_id: plan.product_list.id })))
    )
    updateProductListItemsStep(transform({ plan }, ({ plan }) => plan.update))
    return new WorkflowResponse(transform({ plan }, ({ plan }) => plan.product_list))
  }
)

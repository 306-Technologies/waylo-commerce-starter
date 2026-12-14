import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { createProductListStep } from "../shared-steps/create-product-list"
import { createProductListItemsStep } from "../shared-steps/create-product-list-items"
import { type ResolveProductListCopyInput, resolveProductListCopyStep } from "./steps/resolve-product-list-copy"

// Copies a product list, usually a colleague's shared one, into the caller's own lists, so they can change it
// without changing the original.
export const copyProductListWorkflow = createWorkflow(
  "copy-product-list",
  function (input: ResolveProductListCopyInput) {
    const copy = resolveProductListCopyStep(input)
    const productList = createProductListStep(transform({ copy }, ({ copy }) => copy.product_list))
    createProductListItemsStep(
      transform({ copy, productList }, ({ copy, productList }) =>
        copy.items.map((item) => ({ ...item, list_id: productList.id }))
      )
    )
    return new WorkflowResponse(productList)
  }
)

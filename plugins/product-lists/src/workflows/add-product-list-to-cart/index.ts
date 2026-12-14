import { addToCartWorkflow } from "@medusajs/medusa/core-flows"
import { createWorkflow, transform, when, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import {
  type ResolveProductListCartItemsInput,
  resolveProductListCartItemsStep,
} from "./steps/resolve-product-list-cart-items"

// Puts a product list, or some of its items, in the buyer's cart at the list's quantities. Goes through the native
// add to cart, so prices, stock, order rules and the approval lock apply. Variants no longer sold come back as
// unavailable rather than failing the add.
export const addProductListToCartWorkflow = createWorkflow(
  "add-product-list-to-cart",
  function (input: ResolveProductListCartItemsInput) {
    const resolved = resolveProductListCartItemsStep(input)
    when("product-list-cart-has-items", resolved, (resolved) => resolved.items.length > 0).then(() => {
      addToCartWorkflow.runAsStep({
        input: transform({ resolved }, ({ resolved }) => ({ cart_id: resolved.cart_id, items: resolved.items })),
      })
    })
    return new WorkflowResponse(
      transform({ resolved }, ({ resolved }) => ({
        cart_id: resolved.cart_id,
        added: resolved.items.length,
        results: resolved.results,
      }))
    )
  }
)

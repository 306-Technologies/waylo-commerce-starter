import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { assertOwner, retrieveProductListAccess } from "../../../product-lists/access"

export type AssertProductListOwnerInput = { id: string; customer_id: string }

export const assertProductListOwnerStep = createStep(
  "assert-product-list-owner",
  async (input: AssertProductListOwnerInput, { container }) => {
    const access = await retrieveProductListAccess(container, input.id, input.customer_id)
    assertOwner(access)
    return new StepResponse(access.product_list.id)
  }
)

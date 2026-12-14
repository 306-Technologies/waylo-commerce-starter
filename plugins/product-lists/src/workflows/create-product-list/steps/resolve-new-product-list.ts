import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { getCompanyMembership } from "@waylo-commerce/company/membership"
import type { NewProductList } from "../../shared-steps/create-product-list"

export type ResolveNewProductListInput = { customer_id: string; name: string }

// A list belongs to the company the buyer is an active employee of when they make it, so it can be shared later.
export const resolveNewProductListStep = createStep(
  "resolve-new-product-list",
  async (input: ResolveNewProductListInput, { container }) => {
    const membership = await getCompanyMembership(container, input.customer_id)
    return new StepResponse<NewProductList>({
      ...input,
      company_id: membership?.status === "active" ? membership.company_id : null,
    })
  }
)

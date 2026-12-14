import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { assertCanShop, productListService, retrieveProductListAccess } from "../../../product-lists/access"
import type { NewProductList } from "../../shared-steps/create-product-list"
import type { NewProductListItem } from "../../shared-steps/create-product-list-items"

export type ResolveProductListCopyInput = { id: string; customer_id: string; name?: string }

export type ProductListCopy = { product_list: NewProductList; items: Omit<NewProductListItem, "list_id">[] }

// The copy is the caller's own private list, in the company they are an active employee of now.
export const resolveProductListCopyStep = createStep(
  "resolve-product-list-copy",
  async (input: ResolveProductListCopyInput, { container }) => {
    const access = await retrieveProductListAccess(container, input.id, input.customer_id)
    assertCanShop(access)
    const items = await productListService(container).listProductListItems(
      { list_id: input.id },
      { order: { created_at: "ASC" } }
    )
    return new StepResponse<ProductListCopy>({
      product_list: {
        customer_id: input.customer_id,
        company_id: access.membership?.status === "active" ? access.membership.company_id : null,
        name: input.name ?? access.product_list.name,
      },
      items: items.map(({ variant_id, product_id, quantity, note }) => ({ variant_id, product_id, quantity, note })),
    })
  }
)

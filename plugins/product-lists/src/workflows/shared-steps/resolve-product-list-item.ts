import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import {
  assertOwner,
  productListItemNotFound,
  productListService,
  retrieveProductListAccess,
  type ProductListRow,
} from "../../product-lists/access"

export type ResolveProductListItemInput = { id: string; item_id: string; customer_id: string }

export type ResolvedProductListItem = { product_list: ProductListRow; item_id: string }

// Only the owner changes or removes items. An item of another list is 404.
export const resolveProductListItemStep = createStep(
  "resolve-product-list-item",
  async (input: ResolveProductListItemInput, { container }) => {
    const access = await retrieveProductListAccess(container, input.id, input.customer_id)
    assertOwner(access)
    const [item] = await productListService(container).listProductListItems({ id: input.item_id, list_id: input.id })
    if (!item) {
      throw productListItemNotFound(input.item_id)
    }
    return new StepResponse<ResolvedProductListItem>({ product_list: access.product_list, item_id: item.id })
  }
)

import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import {
  assertCanShop,
  productListService,
  retrieveProductListAccess,
  type ProductListRow,
} from "../../../product-lists/access"
import { type ItemChanges, type ItemInput, planItemChanges } from "../../../product-lists/items"

export type PlanProductListItemsInput = { id: string; customer_id: string; items: ItemInput[] }

export type ProductListItemsPlan = ItemChanges & { product_list: ProductListRow }

type VariantRow = { id: string; product_id: string | null }

// The owner, or a colleague who can buy for the company, adds to a list. Variants must exist.
export const planProductListItemsStep = createStep(
  "plan-product-list-items",
  async (input: PlanProductListItemsInput, { container }) => {
    const access = await retrieveProductListAccess(container, input.id, input.customer_id)
    assertCanShop(access)
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const [{ data }, existing] = await Promise.all([
      query.graph({
        entity: "variant",
        fields: ["id", "product_id"],
        filters: { id: [...new Set(input.items.map(({ variant_id }) => variant_id))] },
      }),
      productListService(container).listProductListItems({ list_id: input.id }, { select: ["id", "variant_id"] }),
    ])
    const variants: VariantRow[] = data
    const productIds = new Map(
      variants.flatMap((variant) => (variant.product_id ? [[variant.id, variant.product_id] as const] : []))
    )
    const changes = planItemChanges(input.items, existing, productIds)
    return new StepResponse<ProductListItemsPlan>({ ...changes, product_list: access.product_list })
  }
)

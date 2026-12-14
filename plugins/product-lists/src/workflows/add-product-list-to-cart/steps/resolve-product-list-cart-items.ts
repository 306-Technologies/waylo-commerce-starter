import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { listSellableVariants, retrieveCustomerCart } from "@waylo-commerce/quick-order/carts"
import { assertCanShop, productListService, retrieveProductListAccess } from "../../../product-lists/access"
import { type CartAdd, planCartAdd, selectItems } from "../../../product-lists/cart"

export type ResolveProductListCartItemsInput = {
  id: string
  customer_id: string
  cart_id: string
  item_ids?: string[]
}

export type ProductListCartItems = CartAdd & { cart_id: string }

export const resolveProductListCartItemsStep = createStep(
  "resolve-product-list-cart-items",
  async (input: ResolveProductListCartItemsInput, { container }) => {
    const access = await retrieveProductListAccess(container, input.id, input.customer_id)
    assertCanShop(access)
    const [cart, rows] = await Promise.all([
      retrieveCustomerCart(container, input.cart_id, input.customer_id),
      productListService(container).listProductListItems(
        { list_id: input.id },
        { select: ["id", "variant_id", "quantity"], order: { created_at: "ASC" } }
      ),
    ])
    const items = selectItems(rows, input.item_ids)
    const variantIds = [...new Set(items.map(({ variant_id }) => variant_id))]
    const sellable = variantIds.length
      ? await listSellableVariants(container, { id: variantIds }, cart.sales_channel_id)
      : []
    const plan = planCartAdd(items, new Set(sellable.map(({ id }) => id)))
    return new StepResponse<ProductListCartItems>({ ...plan, cart_id: cart.id })
  }
)

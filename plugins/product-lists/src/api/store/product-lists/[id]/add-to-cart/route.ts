import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import type { ProductListCartResult } from "../../../../../product-lists/cart"
import type { AddProductListToCart } from "../../../../../schemas/product-lists"
import { addProductListToCartWorkflow } from "../../../../../workflows/add-product-list-to-cart"

export async function POST(
  req: AuthenticatedMedusaRequest<AddProductListToCart>,
  res: MedusaResponse<{ cart_id: string; added: number; results: ProductListCartResult[] }>
) {
  const { result } = await addProductListToCartWorkflow(req.scope).run({
    input: {
      id: req.params.id,
      customer_id: req.auth_context.actor_id,
      cart_id: req.validatedBody.cart_id,
      item_ids: req.validatedBody.item_ids,
    },
  })
  res.status(200).json(result)
}

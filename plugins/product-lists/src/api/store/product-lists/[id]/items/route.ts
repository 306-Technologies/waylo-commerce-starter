import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import type { AddProductListItems } from "../../../../../schemas/product-lists"
import { addProductListItemsWorkflow } from "../../../../../workflows/add-product-list-items"
import { type ProductListDetail, retrieveProductListDetail } from "../../../../projections/product-list"

export async function POST(
  req: AuthenticatedMedusaRequest<AddProductListItems>,
  res: MedusaResponse<{ product_list: ProductListDetail }>
) {
  const customerId = req.auth_context.actor_id
  const { result } = await addProductListItemsWorkflow(req.scope).run({
    input: { id: req.params.id, customer_id: customerId, items: req.validatedBody.items },
  })
  res.status(200).json({ product_list: await retrieveProductListDetail(req.scope, result, customerId) })
}

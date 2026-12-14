import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import type { CopyProductList } from "../../../../../schemas/product-lists"
import { copyProductListWorkflow } from "../../../../../workflows/copy-product-list"
import { type ProductList, retrieveProductListSummary } from "../../../../projections/product-list"

export async function POST(
  req: AuthenticatedMedusaRequest<CopyProductList>,
  res: MedusaResponse<{ product_list: ProductList }>
) {
  const customerId = req.auth_context.actor_id
  const { result } = await copyProductListWorkflow(req.scope).run({
    input: { id: req.params.id, customer_id: customerId, name: req.validatedBody.name },
  })
  res.status(201).json({ product_list: await retrieveProductListSummary(req.scope, result, customerId) })
}

import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { retrieveProductListAccess } from "../../../../product-lists/access"
import type { UpdateProductList } from "../../../../schemas/product-lists"
import { deleteProductListWorkflow } from "../../../../workflows/delete-product-list"
import { updateProductListWorkflow } from "../../../../workflows/update-product-list"
import {
  type ProductList,
  type ProductListDetail,
  retrieveProductListDetail,
  retrieveProductListSummary,
} from "../../../projections/product-list"

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse<{ product_list: ProductListDetail }>) {
  const customerId = req.auth_context.actor_id
  const { product_list } = await retrieveProductListAccess(req.scope, req.params.id, customerId)
  res.status(200).json({ product_list: await retrieveProductListDetail(req.scope, product_list, customerId) })
}

export async function POST(
  req: AuthenticatedMedusaRequest<UpdateProductList>,
  res: MedusaResponse<{ product_list: ProductList }>
) {
  const customerId = req.auth_context.actor_id
  const { result } = await updateProductListWorkflow(req.scope).run({
    input: { ...req.validatedBody, id: req.params.id, customer_id: customerId },
  })
  res.status(200).json({ product_list: await retrieveProductListSummary(req.scope, result, customerId) })
}

export async function DELETE(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse<{ id: string; object: "product_list"; deleted: true }>
) {
  await deleteProductListWorkflow(req.scope).run({
    input: { id: req.params.id, customer_id: req.auth_context.actor_id },
  })
  res.status(200).json({ id: req.params.id, object: "product_list", deleted: true })
}

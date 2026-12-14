import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import type { UpdateProductListItem } from "../../../../../../schemas/product-lists"
import { removeProductListItemWorkflow } from "../../../../../../workflows/remove-product-list-item"
import { updateProductListItemWorkflow } from "../../../../../../workflows/update-product-list-item"
import { type ProductListDetail, retrieveProductListDetail } from "../../../../../projections/product-list"

export async function POST(
  req: AuthenticatedMedusaRequest<UpdateProductListItem>,
  res: MedusaResponse<{ product_list: ProductListDetail }>
) {
  const customerId = req.auth_context.actor_id
  const { result } = await updateProductListItemWorkflow(req.scope).run({
    input: { ...req.validatedBody, id: req.params.id, item_id: req.params.item_id, customer_id: customerId },
  })
  res.status(200).json({ product_list: await retrieveProductListDetail(req.scope, result, customerId) })
}

export async function DELETE(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse<{ id: string; object: "product_list_item"; deleted: true; parent: ProductListDetail }>
) {
  const customerId = req.auth_context.actor_id
  const { result } = await removeProductListItemWorkflow(req.scope).run({
    input: { id: req.params.id, item_id: req.params.item_id, customer_id: customerId },
  })
  res.status(200).json({
    id: req.params.item_id,
    object: "product_list_item",
    deleted: true,
    parent: await retrieveProductListDetail(req.scope, result, customerId),
  })
}

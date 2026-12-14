import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { getCompanyMembership } from "@waylo-commerce/company/membership"
import { productListService } from "../../../product-lists/access"
import type { CreateProductList } from "../../../schemas/product-lists"
import { createProductListWorkflow } from "../../../workflows/create-product-list"
import { listProductListSummaries, type ProductList, retrieveProductListSummary } from "../../projections/product-list"

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse<{ product_lists: ProductList[] }>) {
  const customerId = req.auth_context.actor_id
  const service = productListService(req.scope)
  const membership = await getCompanyMembership(req.scope, customerId)
  const order = { order: { updated_at: "DESC" as const } }
  const [own, shared] = await Promise.all([
    service.listProductLists({ customer_id: customerId }, order),
    membership?.status === "active"
      ? service.listProductLists({ company_id: membership.company_id, shared: true }, order)
      : [],
  ])
  const rows = [...own, ...shared.filter((row) => row.customer_id !== customerId)]
  res.status(200).json({ product_lists: await listProductListSummaries(req.scope, rows, customerId) })
}

export async function POST(
  req: AuthenticatedMedusaRequest<CreateProductList>,
  res: MedusaResponse<{ product_list: ProductList }>
) {
  const customerId = req.auth_context.actor_id
  const { result } = await createProductListWorkflow(req.scope).run({
    input: { name: req.validatedBody.name, customer_id: customerId },
  })
  res.status(201).json({ product_list: await retrieveProductListSummary(req.scope, result, customerId) })
}

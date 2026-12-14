import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { productListService } from "../../../../../product-lists/access"
import type { ListCustomerProductListsQuery } from "../../../../../schemas/product-lists"
import { type AdminProductList, listAdminProductLists } from "../../../../projections/product-list"

type ListResponse = { product_lists: AdminProductList[]; count: number; limit: number; offset: number }

export async function GET(
  req: AuthenticatedMedusaRequest<unknown, ListCustomerProductListsQuery>,
  res: MedusaResponse<ListResponse>
) {
  const customerId = req.params.id
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data: customers } = await query.graph({ entity: "customer", fields: ["id"], filters: { id: customerId } })
  if (!customers.length) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, `Customer with id ${customerId} was not found`)
  }

  const { skip = 0, take = 20 } = req.queryConfig.pagination
  const [rows, count] = await productListService(req.scope).listAndCountProductLists(
    { customer_id: customerId },
    { order: { updated_at: "DESC" }, skip, take }
  )
  res.status(200).json({
    product_lists: await listAdminProductLists(req.scope, rows),
    count,
    limit: take,
    offset: skip,
  })
}

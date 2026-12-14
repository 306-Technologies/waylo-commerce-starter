import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { savedCartService } from "../../../../../saved-carts/access"
import type { ListCompanySavedCartsQuery } from "../../../../../schemas/saved-carts"
import { type AdminSavedCart, listAdminSavedCarts } from "../../../../projections/saved-cart"

type ListResponse = { saved_carts: AdminSavedCart[]; count: number; limit: number; offset: number }

export async function GET(
  req: AuthenticatedMedusaRequest<unknown, ListCompanySavedCartsQuery>,
  res: MedusaResponse<ListResponse>
) {
  const companyId = req.params.id
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data: companies } = await query.graph({ entity: "company", fields: ["id"], filters: { id: companyId } })
  if (!companies.length) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, `Company with id ${companyId} was not found`)
  }

  const { skip = 0, take = 20 } = req.queryConfig.pagination
  const [rows, count] = await savedCartService(req.scope).listAndCountSavedCarts(
    { company_id: companyId },
    { order: { updated_at: "DESC" }, skip, take }
  )
  res.status(200).json({
    saved_carts: await listAdminSavedCarts(req.scope, rows),
    count,
    limit: take,
    offset: skip,
  })
}

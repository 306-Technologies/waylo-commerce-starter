import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { savedCartNotFound, savedCartService } from "../../../../../../saved-carts/access"
import { type AdminSavedCartDetail, retrieveAdminSavedCartDetail } from "../../../../../projections/saved-cart"

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse<{ saved_cart: AdminSavedCartDetail }>) {
  const { id: companyId, saved_cart_id: savedCartId } = req.params
  const [row] = await savedCartService(req.scope).listSavedCarts({ id: savedCartId, company_id: companyId })
  if (!row) {
    throw savedCartNotFound(savedCartId)
  }
  res.status(200).json({ saved_cart: await retrieveAdminSavedCartDetail(req.scope, row) })
}

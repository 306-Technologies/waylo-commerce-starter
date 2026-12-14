import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { type AdminBusinessApplication, retrieveAdminApplication } from "../../../projections/admin-business-application"

export async function GET(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse<{ business_application: AdminBusinessApplication }>
) {
  res.status(200).json({ business_application: await retrieveAdminApplication(req.scope, req.params.id) })
}

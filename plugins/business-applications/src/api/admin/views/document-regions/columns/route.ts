import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import type { HttpTypes } from "@medusajs/framework/types"
import { adminDocumentRegionColumns } from "../../../../projections/document-region-columns"

// Takes precedence over Medusa's `/admin/views/:entity/columns`; saved views
// use Medusa's configuration routes.
export async function GET(
  _req: AuthenticatedMedusaRequest,
  res: MedusaResponse<HttpTypes.AdminViewsEntityColumnsResponse>
) {
  res.status(200).json({ columns: adminDocumentRegionColumns })
}

import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { readAdminDocument } from "../../../../../../projections/admin-business-application"
import { sendPrivateFile } from "../../../../../../responses/send-private-file"

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  sendPrivateFile(res, await readAdminDocument(req.scope, req.params.id, req.params.document_id))
}

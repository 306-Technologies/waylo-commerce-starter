import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { readAdminSignature } from "../../../../projections/admin-business-application"
import { sendPrivateFile } from "../../../../responses/send-private-file"

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  sendPrivateFile(res, await readAdminSignature(req.scope, req.params.id))
}

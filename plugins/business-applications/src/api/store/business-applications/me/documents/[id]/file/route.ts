import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { readApplicantDocument } from "../../../../../../projections/business-application"
import { sendPrivateFile } from "../../../../../../responses/send-private-file"

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  sendPrivateFile(res, await readApplicantDocument(req.scope, req.auth_context.actor_id, req.params.id))
}

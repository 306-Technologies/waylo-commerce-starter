import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import type { AdminRejectBusinessApplication } from "../../../../../schemas/business-applications"
import { rejectBusinessApplicationWorkflow } from "../../../../../workflows"
import { type AdminBusinessApplication, retrieveAdminApplication } from "../../../../projections/admin-business-application"

export async function POST(
  req: AuthenticatedMedusaRequest<AdminRejectBusinessApplication>,
  res: MedusaResponse<{ business_application: AdminBusinessApplication }>
) {
  await rejectBusinessApplicationWorkflow(req.scope).run({
    input: { id: req.params.id, reason: req.validatedBody.reason, reviewed_by: req.auth_context.actor_id },
  })
  res.status(200).json({ business_application: await retrieveAdminApplication(req.scope, req.params.id) })
}

import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { approveBusinessApplicationWorkflow } from "../../../../../workflows"
import { type AdminBusinessApplication, retrieveAdminApplication } from "../../../../projections/admin-business-application"

export async function POST(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse<{ business_application: AdminBusinessApplication }>
) {
  await approveBusinessApplicationWorkflow(req.scope).run({
    input: { id: req.params.id, reviewed_by: req.auth_context.actor_id },
  })
  res.status(200).json({ business_application: await retrieveAdminApplication(req.scope, req.params.id) })
}

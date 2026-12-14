import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { storeResendCompanyInviteWorkflow } from "../../../../../../../workflows/store-company-invites"
import { type CompanyInviteResponse, retrieveCompanyInvite } from "../../../../../../projections/company-invite"

export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse<{ company_invite: CompanyInviteResponse }>) {
  await storeResendCompanyInviteWorkflow(req.scope).run({
    input: { customer_id: req.auth_context.actor_id, id: req.params.id },
  })
  res.status(200).json({ company_invite: await retrieveCompanyInvite(req.scope, req.params.id) })
}

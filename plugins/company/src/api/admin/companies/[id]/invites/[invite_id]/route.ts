import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { revokeCompanyInviteWorkflow } from "../../../../../../workflows/revoke-company-invite"
import { type CompanyInviteResponse, retrieveCompanyInvite } from "../../../../../projections/company-invite"

export async function DELETE(req: AuthenticatedMedusaRequest, res: MedusaResponse<{ company_invite: CompanyInviteResponse }>) {
  await revokeCompanyInviteWorkflow(req.scope).run({ input: { id: req.params.invite_id, company_id: req.params.id } })
  res.status(200).json({ company_invite: await retrieveCompanyInvite(req.scope, req.params.invite_id) })
}

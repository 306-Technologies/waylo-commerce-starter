import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { assertCompanyPermission } from "../../../../../membership/assert-company-permission"
import { getRequestMembership } from "../../../../../membership/request-membership"
import type { CreateCompanyInvite, ListCompanyInvitesQuery } from "../../../../../schemas/invites"
import { storeCreateCompanyInviteWorkflow } from "../../../../../workflows/store-company-invites"
import {
  type CompanyInviteResponse,
  listCompanyInvites,
  retrieveCompanyInvite,
} from "../../../../projections/company-invite"

export async function GET(
  req: AuthenticatedMedusaRequest<unknown, ListCompanyInvitesQuery>,
  res: MedusaResponse<{ company_invites: CompanyInviteResponse[]; count: number; limit: number; offset: number }>,
) {
  const membership = assertCompanyPermission(getRequestMembership(req), {
    permission: "manage_employees",
    requireActiveCompany: false,
  })
  const { limit, offset, status } = req.validatedQuery
  const list = await listCompanyInvites(req.scope, membership.company_id, { status, limit, offset })
  res.status(200).json({ ...list, limit, offset })
}

export async function POST(
  req: AuthenticatedMedusaRequest<CreateCompanyInvite>,
  res: MedusaResponse<{ company_invite: CompanyInviteResponse }>,
) {
  const { result } = await storeCreateCompanyInviteWorkflow(req.scope).run({
    input: { customer_id: req.auth_context.actor_id, ...req.validatedBody },
  })
  res.status(201).json({ company_invite: await retrieveCompanyInvite(req.scope, result.id) })
}

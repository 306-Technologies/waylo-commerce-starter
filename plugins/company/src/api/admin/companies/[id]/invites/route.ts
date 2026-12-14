import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { COMPANY_MODULE } from "../../../../../modules/company"
import type CompanyModuleService from "../../../../../modules/company/service"
import type { CreateCompanyInvite, ListCompanyInvitesQuery } from "../../../../../schemas/invites"
import { createCompanyInviteWorkflow } from "../../../../../workflows/create-company-invite"
import {
  type CompanyInviteResponse,
  listCompanyInvites,
  retrieveCompanyInvite,
} from "../../../../projections/company-invite"

export async function GET(
  req: AuthenticatedMedusaRequest<unknown, ListCompanyInvitesQuery>,
  res: MedusaResponse<{ company_invites: CompanyInviteResponse[]; count: number; limit: number; offset: number }>,
) {
  await req.scope.resolve<CompanyModuleService>(COMPANY_MODULE).retrieveCompany(req.params.id, { select: ["id"] })
  const { limit, offset, status } = req.validatedQuery
  const list = await listCompanyInvites(req.scope, req.params.id, { status, limit, offset })
  res.status(200).json({ ...list, limit, offset })
}

export async function POST(
  req: AuthenticatedMedusaRequest<CreateCompanyInvite>,
  res: MedusaResponse<{ company_invite: CompanyInviteResponse }>,
) {
  const { result } = await createCompanyInviteWorkflow(req.scope).run({
    input: { company_id: req.params.id, ...req.validatedBody },
  })
  res.status(201).json({ company_invite: await retrieveCompanyInvite(req.scope, result.id) })
}

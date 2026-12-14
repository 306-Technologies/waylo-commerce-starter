import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import type { StoreApiComponents } from "@waylo-commerce/types"
import { inviteStatus } from "../../../../invites/invite-status"
import { hashInviteToken } from "../../../../invites/token"
import { COMPANY_MODULE } from "../../../../modules/company"
import type CompanyModuleService from "../../../../modules/company/service"
import type { CompanyInviteToken } from "../../../../schemas/invites"

type CompanyInvitePreview = StoreApiComponents["schemas"]["CompanyInvitePreview"]

export async function POST(
  req: MedusaRequest<CompanyInviteToken>,
  res: MedusaResponse<{ company_invite: CompanyInvitePreview }>,
) {
  const companies = req.scope.resolve<CompanyModuleService>(COMPANY_MODULE)
  const [invite] = await companies.listCompanyInvites(
    { token_hash: hashInviteToken(req.validatedBody.token) },
    { take: 1 },
  )
  if (!invite) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "Invite not found")
  }
  const company = await companies.retrieveCompany(invite.company_id, { select: ["id", "name"] })
  res.status(200).json({
    company_invite: {
      company: { id: company.id, name: company.name },
      email: invite.email,
      role: invite.role,
      status: inviteStatus(invite),
      expires_at: new Date(invite.expires_at).toISOString(),
    },
  })
}

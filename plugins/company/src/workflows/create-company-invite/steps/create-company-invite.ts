import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import type { CompanyRole } from "@waylo-commerce/types"
import { createInviteToken } from "../../../invites/token"
import { COMPANY_MODULE } from "../../../modules/company"
import type CompanyModuleService from "../../../modules/company/service"

export const createCompanyInviteStep = createStep(
  "create-company-invite",
  async (input: { company_id: string; email: string; role: CompanyRole; expires_at: Date }, { container }) => {
    const companies = container.resolve<CompanyModuleService>(COMPANY_MODULE)
    const { token, token_hash } = createInviteToken()
    const invite = await companies.createCompanyInvites({ ...input, token_hash })
    return new StepResponse({ invite, token }, invite.id)
  },
  async (inviteId, { container }) => {
    if (!inviteId) {
      return
    }
    await container.resolve<CompanyModuleService>(COMPANY_MODULE).deleteCompanyInvites(inviteId)
  },
)

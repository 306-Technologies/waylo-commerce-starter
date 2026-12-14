import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { createInviteToken } from "../../../invites/token"
import { COMPANY_MODULE } from "../../../modules/company"
import type CompanyModuleService from "../../../modules/company/service"

type Previous = { id: string; token_hash: string; expires_at: Date }

// A new token replaces the old hash, so the old link stops working.
export const rotateCompanyInviteTokenStep = createStep(
  "rotate-company-invite-token",
  async (input: { previous: Previous; expires_at: Date }, { container }) => {
    const companies = container.resolve<CompanyModuleService>(COMPANY_MODULE)
    const { token, token_hash } = createInviteToken()
    const invite = await companies.updateCompanyInvites({ id: input.previous.id, token_hash, expires_at: input.expires_at })
    return new StepResponse({ invite, token }, input.previous)
  },
  async (previous, { container }) => {
    if (!previous) {
      return
    }
    await container.resolve<CompanyModuleService>(COMPANY_MODULE).updateCompanyInvites(previous)
  },
)

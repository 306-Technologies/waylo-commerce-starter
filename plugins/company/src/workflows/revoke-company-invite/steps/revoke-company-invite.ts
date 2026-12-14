import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { COMPANY_MODULE } from "../../../modules/company"
import type CompanyModuleService from "../../../modules/company/service"

export const revokeCompanyInviteStep = createStep(
  "revoke-company-invite",
  async (input: { id: string }, { container }) => {
    const companies = container.resolve<CompanyModuleService>(COMPANY_MODULE)
    const invite = await companies.updateCompanyInvites({ id: input.id, revoked_at: new Date() })
    return new StepResponse(invite, input.id)
  },
  async (id, { container }) => {
    if (!id) {
      return
    }
    await container.resolve<CompanyModuleService>(COMPANY_MODULE).updateCompanyInvites({ id, revoked_at: null })
  },
)

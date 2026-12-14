import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { COMPANY_MODULE } from "../../../modules/company"
import type CompanyModuleService from "../../../modules/company/service"

export const markCompanyInviteAcceptedStep = createStep(
  "mark-company-invite-accepted",
  async (input: { id: string }, { container }) => {
    const companies = container.resolve<CompanyModuleService>(COMPANY_MODULE)
    await companies.updateCompanyInvites({ id: input.id, accepted_at: new Date() })
    return new StepResponse(undefined, input.id)
  },
  async (id, { container }) => {
    if (!id) {
      return
    }
    await container.resolve<CompanyModuleService>(COMPANY_MODULE).updateCompanyInvites({ id, accepted_at: null })
  },
)

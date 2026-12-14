import { MedusaError } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { getB2BSettings } from "@waylo-commerce/b2b-settings/settings"
import { inviteInvalidError } from "../../errors"
import { COMPANY_MODULE } from "../../modules/company"
import type CompanyModuleService from "../../modules/company/service"

// The company's invite that can still be resent or revoked: not accepted or revoked. Another company's is not found.
export const loadOpenCompanyInviteStep = createStep(
  "load-open-company-invite",
  async (input: { id: string; company_id: string }, { container }) => {
    const companies = container.resolve<CompanyModuleService>(COMPANY_MODULE)
    const [invite] = await companies.listCompanyInvites({ id: input.id, company_id: input.company_id }, { take: 1 })
    if (!invite) {
      throw new MedusaError(MedusaError.Types.NOT_FOUND, `Invite with id ${input.id} was not found`)
    }
    if (invite.accepted_at || invite.revoked_at) {
      throw inviteInvalidError()
    }
    const company = await companies.retrieveCompany(input.company_id, { select: ["name"] })
    const settings = await getB2BSettings(container)
    return new StepResponse({ invite, company_name: company.name, ttl_hours: settings["company.invite_ttl_hours"] })
  },
)

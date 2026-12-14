import type { ICustomerModuleService } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { employeeRuleError, inviteEmailMismatchError, inviteInvalidError } from "../../../errors"
import { inviteStatus, normalizeEmail } from "../../../invites/invite-status"
import { hashInviteToken } from "../../../invites/token"
import { COMPANY_MODULE } from "../../../modules/company"
import type CompanyModuleService from "../../../modules/company/service"

export type AcceptCompanyInviteInput = { token: string; customer_id: string }

// Read-only. Re-checks expiry at accept time and that the signed-in customer's email is the invited one.
export const planInviteAcceptStep = createStep(
  "plan-invite-accept",
  async (input: AcceptCompanyInviteInput, { container }) => {
    const companies = container.resolve<CompanyModuleService>(COMPANY_MODULE)
    const customers = container.resolve<ICustomerModuleService>(Modules.CUSTOMER)
    const [invite] = await companies.listCompanyInvites({ token_hash: hashInviteToken(input.token) }, { take: 1 })
    if (!invite || inviteStatus(invite) !== "pending") {
      throw inviteInvalidError()
    }
    const customer = await customers.retrieveCustomer(input.customer_id, { select: ["id", "email"] })
    if (!customer.email || normalizeEmail(customer.email) !== invite.email) {
      throw inviteEmailMismatchError()
    }
    const [member] = await companies.listEmployees(
      { customer_id: customer.id, status: ["invited", "active"] },
      { select: ["id"], take: 1 },
    )
    if (member) {
      throw employeeRuleError("already_in_company")
    }
    return new StepResponse({ id: invite.id, company_id: invite.company_id, role: invite.role })
  },
)

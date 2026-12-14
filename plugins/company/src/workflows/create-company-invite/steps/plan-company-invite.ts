import type { ICustomerModuleService } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { getB2BSettings } from "@waylo-commerce/b2b-settings/settings"
import type { CompanyRole } from "@waylo-commerce/types"
import { alreadyInvitedError, employeeRuleError } from "../../../errors"
import { inviteExpiry, normalizeEmail } from "../../../invites/invite-status"
import { COMPANY_MODULE } from "../../../modules/company"
import type CompanyModuleService from "../../../modules/company/service"

export type CreateCompanyInviteInput = {
  company_id: string
  email: string
  role?: CompanyRole
  // The inviting employee's role on the storefront; undefined for staff.
  actor_role?: CompanyRole
}

// Read-only. The unique index on open invites per company and email still rejects a racing second invite.
export const planCompanyInviteStep = createStep(
  "plan-company-invite",
  async (input: CreateCompanyInviteInput, { container }) => {
    const companies = container.resolve<CompanyModuleService>(COMPANY_MODULE)
    const customers = container.resolve<ICustomerModuleService>(Modules.CUSTOMER)
    const company = await companies.retrieveCompany(input.company_id)
    const email = normalizeEmail(input.email)
    const settings = await getB2BSettings(container)
    const role: CompanyRole =
      input.role ?? company.settings_override?.["company.default_role"] ?? settings["company.default_role"]

    if (role === "owner" && input.actor_role && input.actor_role !== "owner") {
      throw employeeRuleError("owner_required")
    }

    const [open] = await companies.listCompanyInvites(
      { company_id: company.id, email, accepted_at: null, revoked_at: null },
      { select: ["id"], take: 1 },
    )
    if (open) {
      throw alreadyInvitedError()
    }

    const matches = await customers.listCustomers({ email }, { select: ["id"] })
    if (matches.length) {
      const [member] = await companies.listEmployees(
        { customer_id: matches.map(({ id }) => id), status: ["invited", "active"] },
        { select: ["id"], take: 1 },
      )
      if (member) {
        throw employeeRuleError("already_in_company")
      }
    }

    return new StepResponse({
      email,
      role,
      expires_at: inviteExpiry(settings["company.invite_ttl_hours"]),
      company_name: company.name,
    })
  },
)

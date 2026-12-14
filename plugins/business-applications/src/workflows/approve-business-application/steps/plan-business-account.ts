import { MedusaError } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { getCompanyMembership } from "@waylo-commerce/company/membership"
import type { SubmittedApplication } from "../../shared-steps/load-submitted-business-application"

// The company and its billing address, from what the applicant submitted.
export const planBusinessAccountStep = createStep(
  "plan-business-account",
  async (application: SubmittedApplication, { container }) => {
    if (await getCompanyMembership(container, application.customer_id)) {
      throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "The applicant already belongs to a business account")
    }
    const { fields } = application
    const name = fields.company_name
    if (!name) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, "The application has no company name")
    }
    return new StepResponse({
      company: {
        name,
        email: application.email,
        phone: fields.phone ?? null,
        tax_id: fields.tax_id ?? null,
        status: "active" as const,
        metadata: { business_application_id: application.id },
      },
      address: {
        type: "billing" as const,
        is_default: true,
        company: name,
        first_name: fields.contact_first_name ?? null,
        last_name: fields.contact_last_name ?? null,
        address_1: fields.address_1 ?? null,
        address_2: fields.address_2 ?? null,
        city: fields.city ?? null,
        province: fields.province ?? null,
        postal_code: fields.postal_code ?? null,
        country_code: application.country_code,
        phone: fields.phone ?? null,
      },
    })
  }
)

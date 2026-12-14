import type { ICustomerModuleService } from "@medusajs/framework/types"
import { MedusaError, Modules } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { getCompanyMembership } from "@waylo-commerce/company/membership"
import { normalizeCountryCode, normalizeProvinceCode } from "../../../business-applications/requirements"
import { documentService } from "../../shared-steps/document-service"

export type CreateBusinessApplicationInput = {
  customer_id: string
  auth_identity_id: string
  country_code: string
  province_code?: string
}

export type NewBusinessApplication = {
  customer_id: string
  auth_identity_id: string
  email: string
  country_code: string
  province_code: string | null
}

// One open application per customer, and none for someone already in a company. A rejected applicant can start again.
export const planBusinessApplicationStep = createStep(
  "plan-business-application",
  async (input: CreateBusinessApplicationInput, { container }) => {
    if (await getCompanyMembership(container, input.customer_id)) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, "You already belong to a business account")
    }
    const open = await documentService(container).listBusinessApplications(
      { customer_id: input.customer_id, status: ["draft", "submitted"] },
      { select: ["id"], take: 1 }
    )
    if (open.length) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, "You already have an application in progress")
    }
    const customer = await container
      .resolve<ICustomerModuleService>(Modules.CUSTOMER)
      .retrieveCustomer(input.customer_id, { select: ["email"] })
    return new StepResponse<NewBusinessApplication>({
      customer_id: input.customer_id,
      auth_identity_id: input.auth_identity_id,
      email: customer.email,
      country_code: normalizeCountryCode(input.country_code),
      province_code: input.province_code ? normalizeProvinceCode(input.province_code) : null,
    })
  }
)

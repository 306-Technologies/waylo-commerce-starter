import { emitEventStep } from "@medusajs/medusa/core-flows"
import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import {
  addEmployeeWorkflow,
  createCompanyAddressWorkflow,
  createCompanyWorkflow,
} from "@waylo-commerce/company/workflows"
import { BUSINESS_APPLICATION_EVENTS } from "../../business-applications/events"
import { loadSubmittedBusinessApplicationStep } from "../shared-steps/load-submitted-business-application"
import { updateBusinessApplicationStep } from "../shared-steps/update-business-application"
import { planBusinessAccountStep } from "./steps/plan-business-account"

// Approving creates the business account in one go: an active company, the applicant as its owner and their address
// as its default billing address. Any failure rolls all of it back.
export const approveBusinessApplicationWorkflow = createWorkflow(
  "approve-business-application",
  function (input: { id: string; reviewed_by: string }) {
    const application = loadSubmittedBusinessApplicationStep(input.id)
    const plan = planBusinessAccountStep(application)
    const companyInput = transform({ plan }, ({ plan }) => plan.company)
    const company = createCompanyWorkflow.runAsStep({ input: companyInput })
    const ownerInput = transform({ application, company }, ({ application, company }) => ({
      company_id: company.id,
      customer_id: application.customer_id,
      role: "owner" as const,
    }))
    addEmployeeWorkflow.runAsStep({ input: ownerInput })
    const addressInput = transform({ plan, company }, ({ plan, company }) => ({
      company_id: company.id,
      address: plan.address,
    }))
    createCompanyAddressWorkflow.runAsStep({ input: addressInput })
    const update = transform({ input, company }, ({ input, company }) => ({
      id: input.id,
      status: "approved" as const,
      company_id: company.id,
      reviewed_at: new Date(),
      reviewed_by: input.reviewed_by,
    }))
    const result = updateBusinessApplicationStep(update)
    const event = transform({ application, company }, ({ application, company }) => ({
      eventName: BUSINESS_APPLICATION_EVENTS.APPROVED,
      data: { id: application.id, customer_id: application.customer_id, company_id: company.id },
    }))
    emitEventStep(event)
    return new WorkflowResponse(result)
  }
)

import { emitEventStep } from "@medusajs/medusa/core-flows"
import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { sendCompanyInviteEmailStep } from "../shared-steps/send-company-invite-email"
import { createCompanyInviteStep } from "./steps/create-company-invite"
import { type CreateCompanyInviteInput, planCompanyInviteStep } from "./steps/plan-company-invite"

export const createCompanyInviteWorkflow = createWorkflow(
  "create-company-invite",
  function (input: CreateCompanyInviteInput) {
    const plan = planCompanyInviteStep(input)
    const created = createCompanyInviteStep(
      transform({ input, plan }, ({ input, plan }) => ({
        company_id: input.company_id,
        email: plan.email,
        role: plan.role,
        expires_at: plan.expires_at,
      })),
    )
    sendCompanyInviteEmailStep(
      transform({ plan, created }, ({ plan, created }) => ({
        invite_id: created.invite.id,
        email: plan.email,
        role: plan.role,
        company_name: plan.company_name,
        token: created.token,
        expires_at: plan.expires_at,
      })),
    )
    emitEventStep({
      eventName: "company-invite.created",
      data: transform({ created }, ({ created }) => ({ id: created.invite.id, company_id: created.invite.company_id })),
    })
    return new WorkflowResponse(transform({ created }, ({ created }) => created.invite))
  },
)

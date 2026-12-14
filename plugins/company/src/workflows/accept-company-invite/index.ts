import { emitEventStep } from "@medusajs/medusa/core-flows"
import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { addEmployeeWorkflow } from "../add-employee"
import { markCompanyInviteAcceptedStep } from "./steps/mark-company-invite-accepted"
import { type AcceptCompanyInviteInput, planInviteAcceptStep } from "./steps/plan-invite-accept"

// Marks the invite used before adding the employee, so a second accept of the same link fails on the plan's
// re-read once this one commits.
export const acceptCompanyInviteWorkflow = createWorkflow(
  "accept-company-invite",
  function (input: AcceptCompanyInviteInput) {
    const plan = planInviteAcceptStep(input)
    markCompanyInviteAcceptedStep(transform({ plan }, ({ plan }) => ({ id: plan.id })))
    const employee = addEmployeeWorkflow.runAsStep({
      input: transform({ input, plan }, ({ input, plan }) => ({
        company_id: plan.company_id,
        customer_id: input.customer_id,
        role: plan.role,
      })),
    })
    emitEventStep({
      eventName: "company-invite.accepted",
      data: transform({ plan, employee }, ({ plan, employee }) => ({
        id: plan.id,
        company_id: plan.company_id,
        employee_id: employee.id,
      })),
    })
    return new WorkflowResponse(employee)
  },
)

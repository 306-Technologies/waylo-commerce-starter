import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import type { CompanyRole } from "@waylo-commerce/types"
import { createCompanyInviteWorkflow } from "../create-company-invite"
import { resendCompanyInviteWorkflow } from "../resend-company-invite"
import { revokeCompanyInviteWorkflow } from "../revoke-company-invite"
import { assertCompanyPermissionStep } from "../shared-steps/assert-company-permission"

// A buyer with manage_employees invites to, resends or revokes for their own company. The permission check runs
// here, not only in the route, so it holds for every caller.
export const storeCreateCompanyInviteWorkflow = createWorkflow(
  "store-create-company-invite",
  function (input: { customer_id: string; email: string; role?: CompanyRole }) {
    const membership = assertCompanyPermissionStep({
      customer_id: input.customer_id,
      permission: "manage_employees",
      requireActiveCompany: true,
    })
    return new WorkflowResponse(
      createCompanyInviteWorkflow.runAsStep({
        input: transform({ input, membership }, ({ input, membership }) => ({
          company_id: membership.company_id,
          email: input.email,
          role: input.role,
          actor_role: membership.role,
        })),
      }),
    )
  },
)

export const storeResendCompanyInviteWorkflow = createWorkflow(
  "store-resend-company-invite",
  function (input: { customer_id: string; id: string }) {
    const membership = assertCompanyPermissionStep({
      customer_id: input.customer_id,
      permission: "manage_employees",
      requireActiveCompany: true,
    })
    return new WorkflowResponse(
      resendCompanyInviteWorkflow.runAsStep({
        input: transform({ input, membership }, ({ input, membership }) => ({
          id: input.id,
          company_id: membership.company_id,
        })),
      }),
    )
  },
)

export const storeRevokeCompanyInviteWorkflow = createWorkflow(
  "store-revoke-company-invite",
  function (input: { customer_id: string; id: string }) {
    const membership = assertCompanyPermissionStep({
      customer_id: input.customer_id,
      permission: "manage_employees",
      requireActiveCompany: false,
    })
    return new WorkflowResponse(
      revokeCompanyInviteWorkflow.runAsStep({
        input: transform({ input, membership }, ({ input, membership }) => ({
          id: input.id,
          company_id: membership.company_id,
        })),
      }),
    )
  },
)

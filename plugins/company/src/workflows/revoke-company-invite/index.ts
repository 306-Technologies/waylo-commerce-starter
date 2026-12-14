import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { loadOpenCompanyInviteStep } from "../shared-steps/load-open-company-invite"
import { revokeCompanyInviteStep } from "./steps/revoke-company-invite"

export const revokeCompanyInviteWorkflow = createWorkflow(
  "revoke-company-invite",
  function (input: { id: string; company_id: string }) {
    const loaded = loadOpenCompanyInviteStep(input)
    const invite = revokeCompanyInviteStep(transform({ loaded }, ({ loaded }) => ({ id: loaded.invite.id })))
    return new WorkflowResponse(invite)
  },
)

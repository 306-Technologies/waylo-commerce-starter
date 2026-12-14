import { createWorkflow, transform, WorkflowResponse } from "@medusajs/framework/workflows-sdk"
import { loadOpenCompanyInviteStep } from "../shared-steps/load-open-company-invite"
import { sendCompanyInviteEmailStep } from "../shared-steps/send-company-invite-email"
import { inviteExpiry } from "../../invites/invite-status"
import { rotateCompanyInviteTokenStep } from "./steps/rotate-company-invite-token"

export const resendCompanyInviteWorkflow = createWorkflow(
  "resend-company-invite",
  function (input: { id: string; company_id: string }) {
    const loaded = loadOpenCompanyInviteStep(input)
    const rotated = rotateCompanyInviteTokenStep(
      transform({ loaded }, ({ loaded }) => ({
        previous: {
          id: loaded.invite.id,
          token_hash: loaded.invite.token_hash,
          expires_at: new Date(loaded.invite.expires_at),
        },
        expires_at: inviteExpiry(loaded.ttl_hours),
      })),
    )
    sendCompanyInviteEmailStep(
      transform({ loaded, rotated }, ({ loaded, rotated }) => ({
        invite_id: rotated.invite.id,
        email: rotated.invite.email,
        role: rotated.invite.role,
        company_name: loaded.company_name,
        token: rotated.token,
        expires_at: new Date(rotated.invite.expires_at),
      })),
    )
    return new WorkflowResponse(transform({ rotated }, ({ rotated }) => rotated.invite))
  },
)

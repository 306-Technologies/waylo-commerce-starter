import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import type { CompanyRole } from "@waylo-commerce/types"
import { inviteAcceptUrl } from "../../invites/accept-url"
import { hasNotificationChannel } from "../../invites/notification-channel"

export const COMPANY_INVITE_TEMPLATE = "company-invite"

export type SendCompanyInviteEmailInput = {
  invite_id: string
  email: string
  role: CompanyRole
  company_name: string
  token: string
  expires_at: Date
}

// Fail-soft: without an email provider or on a send error the invite stays, and staff or the inviter can resend it.
// Nothing to compensate: a sent email can't be unsent.
export const sendCompanyInviteEmailStep = createStep(
  "send-company-invite-email",
  async (input: SendCompanyInviteEmailInput, { container }) => {
    const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
    const config = container.resolve(ContainerRegistrationKeys.CONFIG_MODULE)
    const acceptUrl = inviteAcceptUrl(process.env, input.token)
    if (!hasNotificationChannel(config.modules, "email") || !acceptUrl) {
      logger.warn(`[company:invite] No email provider or storefront URL, invite ${input.invite_id} not emailed`)
      return new StepResponse({ sent: false })
    }
    try {
      await container.resolve(Modules.NOTIFICATION).createNotifications({
        to: input.email,
        channel: "email",
        template: COMPANY_INVITE_TEMPLATE,
        trigger_type: "company-invite.created",
        resource_id: input.invite_id,
        resource_type: "company_invite",
        data: {
          company_invite_id: input.invite_id,
          company_name: input.company_name,
          role: input.role,
          accept_url: acceptUrl,
          expires_at: input.expires_at.toISOString(),
        },
      })
      return new StepResponse({ sent: true })
    } catch (error) {
      logger.warn(
        `[company:invite] Couldn't email invite ${input.invite_id}: ${error instanceof Error ? error.message : String(error)}`,
      )
      return new StepResponse({ sent: false })
    }
  },
)

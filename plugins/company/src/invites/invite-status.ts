import type { StoreApiComponents } from "@waylo-commerce/types"

export type CompanyInviteStatus = StoreApiComponents["schemas"]["CompanyInviteStatus"]

type InviteDates = {
  expires_at: Date | string
  accepted_at: Date | string | null
  revoked_at: Date | string | null
}

export function inviteStatus(invite: InviteDates, now: Date = new Date()): CompanyInviteStatus {
  if (invite.accepted_at) return "accepted"
  if (invite.revoked_at) return "revoked"
  return new Date(invite.expires_at).getTime() <= now.getTime() ? "expired" : "pending"
}

export const inviteExpiry = (ttlHours: number, now: Date = new Date()): Date =>
  new Date(now.getTime() + ttlHours * 60 * 60 * 1000)

export const normalizeEmail = (email: string): string => email.trim().toLowerCase()

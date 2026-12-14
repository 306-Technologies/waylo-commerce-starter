import "@tanstack/react-start/server-only"

import { sdk } from "@/lib/config"
import { getAuthHeaders, setAuthToken } from "@/lib/data/server/cookies"
import { transferCart } from "@/lib/data/server/customer"
import medusaError from "@/lib/util/medusa-error"
import type { CompanyInvite, CompanyInvitePreview, CompanyRole } from "@/types/company-invite"

const path = (id: string) => `/store/companies/me/invites/${encodeURIComponent(id)}`

export async function listCompanyInvites(): Promise<CompanyInvite[]> {
  const { company_invites } = await sdk.client.fetch<{ company_invites: CompanyInvite[] }>(
    "/store/companies/me/invites",
    { method: "GET", headers: await getAuthHeaders() }
  )
  return company_invites
}

export async function createCompanyInvite(body: { email: string; role: CompanyRole }): Promise<CompanyInvite> {
  const { company_invite } = await sdk.client
    .fetch<{ company_invite: CompanyInvite }>("/store/companies/me/invites", {
      method: "POST",
      headers: await getAuthHeaders(),
      body,
    })
    .catch(medusaError)
  return company_invite
}

export async function resendCompanyInvite(id: string): Promise<void> {
  await sdk.client
    .fetch(`${path(id)}/resend`, { method: "POST", headers: await getAuthHeaders() })
    .catch(medusaError)
}

export async function revokeCompanyInvite(id: string): Promise<void> {
  await sdk.client.fetch(path(id), { method: "DELETE", headers: await getAuthHeaders() }).catch(medusaError)
}

export async function previewCompanyInvite(token: string): Promise<CompanyInvitePreview | null> {
  return sdk.client
    .fetch<{ company_invite: CompanyInvitePreview }>("/store/company-invites/preview", {
      method: "POST",
      body: { token },
    })
    .then(({ company_invite }) => company_invite)
    .catch(() => null)
}

export async function acceptCompanyInvite(token: string, headers?: Record<string, string>): Promise<void> {
  await sdk.client
    .fetch("/store/company-invites/accept", {
      method: "POST",
      headers: headers ?? (await getAuthHeaders()),
      body: { token },
    })
    .catch(medusaError)
}

export type JoinByInviteInput = {
  token: string
  password: string
  mode: "sign-in" | "create"
  first_name?: string
  last_name?: string
}

// Signs in, or creates a customer account (never a company), with the invited email, then accepts the invite.
export async function joinByInvite(input: JoinByInviteInput): Promise<void> {
  const invite = await previewCompanyInvite(input.token)
  if (!invite || invite.status !== "pending") {
    throw new Error("This invite link is no longer valid. Ask for a new one.")
  }
  const credentials = { email: invite.email, password: input.password }
  if (input.mode === "create") {
    const registration = await sdk.auth.register("customer", "emailpass", credentials).catch(medusaError)
    await sdk.store.customer
      .create(
        { email: invite.email, first_name: input.first_name || undefined, last_name: input.last_name || undefined },
        {},
        { authorization: `Bearer ${registration}` }
      )
      .catch(medusaError)
  }
  const token = await sdk.auth.login("customer", "emailpass", credentials).catch(medusaError)
  if (typeof token !== "string") {
    throw new Error("Couldn't sign in with this account.")
  }
  await setAuthToken(token)
  // The cookie just set isn't on this request yet, so the new session's token is sent directly.
  await acceptCompanyInvite(input.token, { authorization: `Bearer ${token}` })
  await transferCart().catch(() => undefined)
}

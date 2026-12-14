import { mutate } from "@/lib/data/mutate"
import * as invites from "@/lib/data/server/company-invites"
import type { CompanyRole } from "@/types/company-invite"
import { createServerFn } from "@tanstack/react-start"

const listCompanyInvitesFn = createServerFn({ method: "GET", strict: { output: false } }).handler(() =>
  invites.listCompanyInvites()
)

const createCompanyInviteFn = createServerFn({ method: "POST", strict: { output: false } })
  .validator((data: { email: string; role: CompanyRole }) => data)
  .handler(({ data }) => invites.createCompanyInvite(data))

const resendCompanyInviteFn = createServerFn({ method: "POST", strict: { output: false } })
  .validator((id: string) => id)
  .handler(({ data }) => invites.resendCompanyInvite(data))

const revokeCompanyInviteFn = createServerFn({ method: "POST", strict: { output: false } })
  .validator((id: string) => id)
  .handler(({ data }) => invites.revokeCompanyInvite(data))

const previewCompanyInviteFn = createServerFn({ method: "GET", strict: { output: false } })
  .validator((token: string) => token)
  .handler(({ data }) => invites.previewCompanyInvite(data))

const acceptCompanyInviteFn = createServerFn({ method: "POST", strict: { output: false } })
  .validator((token: string) => token)
  .handler(({ data }) => invites.acceptCompanyInvite(data))

const joinByInviteFn = createServerFn({ method: "POST", strict: { output: false } })
  .validator((data: invites.JoinByInviteInput) => data)
  .handler(({ data }) => invites.joinByInvite(data))

export type { JoinByInviteInput } from "@/lib/data/server/company-invites"
export const listCompanyInvites = () => listCompanyInvitesFn()
export const createCompanyInvite = (data: { email: string; role: CompanyRole }) =>
  mutate(() => createCompanyInviteFn({ data }))
export const resendCompanyInvite = (id: string) => mutate(() => resendCompanyInviteFn({ data: id }))
export const revokeCompanyInvite = (id: string) => mutate(() => revokeCompanyInviteFn({ data: id }))
export const previewCompanyInvite = (token: string) => previewCompanyInviteFn({ data: token })
export const acceptCompanyInvite = (token: string) => mutate(() => acceptCompanyInviteFn({ data: token }))
export const joinByInvite = (data: invites.JoinByInviteInput) => mutate(() => joinByInviteFn({ data }))

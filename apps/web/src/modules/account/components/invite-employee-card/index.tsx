import { StatusBadge } from "@waylo-commerce/ui/components/badge"
import { Input } from "@waylo-commerce/ui/components/input"
import { Label } from "@waylo-commerce/ui/components/label"
import { toast } from "@waylo-commerce/ui/components/toaster"
import { formatDateAndTime } from "@waylo-commerce/utils"
import { MailIcon } from "lucide-react"
import { type FormEvent, useId, useState } from "react"

import { createCompanyInvite, resendCompanyInvite, revokeCompanyInvite } from "@/lib/data/company-invites"
import { AccountCard, PRIMARY_BUTTON, SMALL_BUTTON } from "@/modules/account/components/account-card"
import { ROLE_LABELS } from "@/modules/account/components/employees-card/employee"
import NativeSelect from "@/modules/common/components/native-select"
import type { CompanyInvite, CompanyRole } from "@/types/company-invite"

const INVITABLE: CompanyRole[] = ["buyer", "viewer", "admin"]

/** Owners and admins invite colleagues by email and manage the invites still open. */
const InviteEmployeeCard = ({ invites, canInviteOwner }: { invites: CompanyInvite[]; canInviteOwner: boolean }) => {
  const id = useId()
  const roles = canInviteOwner ? [...INVITABLE, "owner" as const] : INVITABLE
  const [email, setEmail] = useState("")
  const [role, setRole] = useState<CompanyRole>("buyer")
  const [busy, setBusy] = useState<string | null>(null)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const address = email.trim()
    if (!address) return
    setBusy("new")
    try {
      await createCompanyInvite({ email: address, role })
      toast.success(`Invite sent to ${address}.`)
      setEmail("")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn't send the invite.")
    } finally {
      setBusy(null)
    }
  }

  const act = async (invite: CompanyInvite, action: "resend" | "revoke") => {
    setBusy(invite.id)
    try {
      await (action === "resend" ? resendCompanyInvite(invite.id) : revokeCompanyInvite(invite.id))
      toast.success(action === "resend" ? `Invite sent again to ${invite.email}.` : "Invite revoked.")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn't change the invite.")
    } finally {
      setBusy(null)
    }
  }

  return (
    <AccountCard title="Invite employees" aside={`${invites.length} open`} testId="invite-employee-card">
      <form onSubmit={submit} className="grid gap-3 small:grid-cols-[1fr_10rem_auto] small:items-end">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-email`} size="small" weight="plus">
            Email
          </Label>
          <Input
            id={`${id}-email`}
            type="email"
            required
            placeholder="colleague@company.example"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            data-testid="invite-email"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-role`} size="small" weight="plus">
            Role
          </Label>
          <NativeSelect
            id={`${id}-role`}
            value={role}
            onChange={(event) => {
              const next = roles.find((option) => option === event.target.value)
              if (next) setRole(next)
            }}
            data-testid="invite-role"
          >
            {roles.map((option) => (
              <option key={option} value={option}>
                {ROLE_LABELS[option]}
              </option>
            ))}
          </NativeSelect>
        </div>
        <button type="submit" disabled={busy === "new"} className={PRIMARY_BUTTON} data-testid="invite-submit">
          <MailIcon aria-hidden size={14} />
          {busy === "new" ? "Sending…" : "Send invite"}
        </button>
      </form>

      {invites.length > 0 && (
        <ul className="flex flex-col divide-y divide-border" data-testid="invites">
          {invites.map((invite) => (
            <li key={invite.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-ui">
              <span className="flex min-w-0 flex-col">
                <span className="truncate font-medium">{invite.email}</span>
                <span className="text-xs text-muted-foreground">
                  {ROLE_LABELS[invite.role]} ·{" "}
                  {invite.status === "expired" ? "expired" : "expires"} {formatDateAndTime(invite.expires_at)}
                </span>
              </span>
              <span className="flex items-center gap-2">
                <StatusBadge color={invite.status === "expired" ? "red" : "orange"}>
                  {invite.status === "expired" ? "Expired" : "Invited"}
                </StatusBadge>
                <button
                  type="button"
                  disabled={busy === invite.id}
                  onClick={() => void act(invite, "resend")}
                  className={SMALL_BUTTON}
                >
                  Resend
                </button>
                <button
                  type="button"
                  disabled={busy === invite.id}
                  onClick={() => void act(invite, "revoke")}
                  className={SMALL_BUTTON}
                >
                  Revoke
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </AccountCard>
  )
}

export default InviteEmployeeCard

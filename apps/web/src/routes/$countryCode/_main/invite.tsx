import { Input } from "@waylo-commerce/ui/components/input"
import { Label } from "@waylo-commerce/ui/components/label"
import { createFileRoute, notFound, useNavigate, useParams } from "@tanstack/react-router"
import { type FormEvent, useId, useState } from "react"

import { acceptCompanyInvite, joinByInvite, previewCompanyInvite } from "@/lib/data/company-invites"
import { retrieveCustomer, signout } from "@/lib/data/customer"
import { FEATURES } from "@/lib/features"
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from "@/modules/account/components/account-card"
import { ROLE_LABELS } from "@/modules/account/components/employees-card/employee"
import AccountSpinner from "@/modules/account/components/account-spinner"

export const Route = createFileRoute("/$countryCode/_main/invite")({
  validateSearch: (search: Record<string, unknown>) => ({
    token: typeof search.token === "string" ? search.token : "",
  }),
  loaderDeps: ({ search }) => ({ token: search.token }),
  beforeLoad: () => {
    if (!FEATURES.invites) {
      throw notFound()
    }
  },
  loader: async ({ deps }) => {
    const [invite, customer] = await Promise.all([
      deps.token ? previewCompanyInvite(deps.token) : Promise.resolve(null),
      retrieveCustomer().catch(() => null),
    ])
    return { invite, customer, token: deps.token }
  },
  head: () => ({ meta: [{ title: "Join your company" }, { name: "robots", content: "noindex" }] }),
  pendingComponent: AccountSpinner,
  component: InvitePage,
})

const CARD = "mx-auto flex w-full max-w-md flex-col gap-4 rounded-3xl bg-card p-6 text-card-foreground"

function InvitePage() {
  const { invite, customer, token } = Route.useLoaderData()
  const { countryCode = "" } = useParams({ strict: false })
  const navigate = useNavigate()
  const id = useId()
  const [mode, setMode] = useState<"sign-in" | "create">("create")
  const [password, setPassword] = useState("")
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const done = () => navigate({ href: `/${countryCode}/account/company` })

  const run = async (work: () => Promise<unknown>) => {
    setBusy(true)
    setError(null)
    try {
      await work()
      await done()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong. Try again.")
      setBusy(false)
    }
  }

  if (!invite || invite.status !== "pending") {
    return (
      <div className="content-container py-12">
        <section className={CARD} data-testid="invite-invalid">
          <h1 className="heading-section">This invite can’t be used</h1>
          <p className="text-ui text-muted-foreground">
            {invite?.status === "accepted"
              ? "It was already accepted. Sign in to see your company."
              : "The link has expired, was replaced by a newer one, or was revoked. Ask your company for a new invite."}
          </p>
        </section>
      </div>
    )
  }

  const heading = (
    <>
      <h1 className="heading-section">Join {invite.company.name}</h1>
      <p className="text-ui text-muted-foreground">
        You’re invited as {ROLE_LABELS[invite.role].toLowerCase()} with <strong>{invite.email}</strong>.
      </p>
    </>
  )

  if (customer) {
    const matches = customer.email?.toLowerCase() === invite.email
    return (
      <div className="content-container py-12">
        <section className={CARD} data-testid="invite-signed-in">
          {heading}
          {customer.employee ? (
            <p className="text-ui text-muted-foreground">
              Your account already belongs to {customer.employee.company.name}, so it can’t join another company.
            </p>
          ) : matches ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => void run(() => acceptCompanyInvite(token))}
              className={PRIMARY_BUTTON}
              data-testid="invite-accept"
            >
              {busy ? "Joining…" : `Join ${invite.company.name}`}
            </button>
          ) : (
            <>
              <p className="text-ui text-muted-foreground">
                You’re signed in as {customer.email}. Sign out, then open the link again to join with {invite.email}.
              </p>
              <button type="button" onClick={() => void signout(countryCode)} className={SECONDARY_BUTTON}>
                Sign out
              </button>
            </>
          )}
          {error && <p className="text-ui text-destructive">{error}</p>}
        </section>
      </div>
    )
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    void run(() =>
      joinByInvite({ token, password, mode, first_name: firstName.trim(), last_name: lastName.trim() })
    )
  }

  return (
    <div className="content-container py-12">
      <form onSubmit={submit} className={CARD} data-testid="invite-join">
        {heading}
        <div className="flex gap-2 text-ui">
          <button
            type="button"
            onClick={() => setMode("create")}
            className={mode === "create" ? PRIMARY_BUTTON : SECONDARY_BUTTON}
          >
            I’m new here
          </button>
          <button
            type="button"
            onClick={() => setMode("sign-in")}
            className={mode === "sign-in" ? PRIMARY_BUTTON : SECONDARY_BUTTON}
          >
            I have an account
          </button>
        </div>
        {mode === "create" && (
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${id}-first`} size="small" weight="plus">
                First name
              </Label>
              <Input id={`${id}-first`} value={firstName} onChange={(event) => setFirstName(event.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${id}-last`} size="small" weight="plus">
                Last name
              </Label>
              <Input id={`${id}-last`} value={lastName} onChange={(event) => setLastName(event.target.value)} />
            </div>
          </div>
        )}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-email`} size="small" weight="plus">
            Email
          </Label>
          <Input id={`${id}-email`} value={invite.email} disabled readOnly />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-password`} size="small" weight="plus">
            {mode === "create" ? "Choose a password" : "Password"}
          </Label>
          <Input
            id={`${id}-password`}
            type="password"
            required
            minLength={mode === "create" ? 8 : undefined}
            autoComplete={mode === "create" ? "new-password" : "current-password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            data-testid="invite-password"
          />
        </div>
        {error && <p className="text-ui text-destructive">{error}</p>}
        <button type="submit" disabled={busy || !password} className={PRIMARY_BUTTON} data-testid="invite-join-submit">
          {busy ? "Joining…" : mode === "create" ? `Create account and join` : `Sign in and join`}
        </button>
      </form>
    </div>
  )
}

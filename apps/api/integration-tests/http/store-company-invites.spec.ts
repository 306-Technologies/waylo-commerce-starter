import { createHash } from "node:crypto"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { medusaIntegrationTestRunner } from "@medusajs/test-utils"
import { createAdminHeaders } from "../helpers/admin-headers"
import { createPublishableKey, signUpCustomer } from "../helpers/customer-auth"

jest.setTimeout(60 * 1000)

type Invite = { id: string; company_id: string; email: string; role: string; status: string }
type ErrorResponse = { status: number; data: { code?: string; message: string } }
type Member = { customerId: string; headers: Record<string, string> }
type InviteService = { updateCompanyInvites: (data: Record<string, unknown>) => Promise<unknown> }
type GroupRow = { groups: { id: string }[] | null }

medusaIntegrationTestRunner({
  env: {},
  testSuite: ({ api, getContainer }) => {
    let adminHeaders: Record<string, string>
    let publishableKey: string
    let emailCount = 0

    beforeEach(async () => {
      adminHeaders = await createAdminHeaders(getContainer())
      publishableKey = await createPublishableKey(getContainer())
    })

    const fail = (request: Promise<unknown>) =>
      request.then(
        () => {
          throw new Error("expected the request to fail")
        },
        (error: { response: ErrorResponse }) => error.response,
      )

    const createCompany = async (name: string) =>
      (
        await api.post(
          "/admin/companies",
          { name, email: `buying@${name.toLowerCase()}.example`, status: "active" },
          { headers: adminHeaders },
        )
      ).data.company as { id: string; customer_group_id: string }

    const member = async (companyId: string, role: string): Promise<Member> => {
      const { customerId, headers } = await signUpCustomer(api, publishableKey, `member-${++emailCount}@example.test`)
      await api.post(`/admin/companies/${companyId}/employees`, { customer_id: customerId, role }, { headers: adminHeaders })
      return { customerId, headers }
    }

    // The token is only emailed, so tests give the invite a known one.
    const withToken = async (inviteId: string) => {
      const token = `test-token-${inviteId}`
      const invites: InviteService = getContainer().resolve("company")
      await invites.updateCompanyInvites({ id: inviteId, token_hash: createHash("sha256").update(token).digest("hex") })
      return token
    }

    const keyOnly = () => ({ "x-publishable-api-key": publishableKey })

    describe("on the storefront", () => {
      let company: { id: string; customer_group_id: string }
      let owner: Member
      let buyer: Member

      beforeEach(async () => {
        company = await createCompany("Northwind")
        owner = await member(company.id, "owner")
        buyer = await member(company.id, "buyer")
      })

      it("lets an owner invite, and the invitee accepts after creating an account", async () => {
        const created = await api.post(
          "/store/companies/me/invites",
          { email: "Sam@Example.test", role: "buyer" },
          { headers: owner.headers },
        )
        expect(created.status).toBe(201)
        const invite: Invite = created.data.company_invite
        expect(invite).toMatchObject({ email: "sam@example.test", role: "buyer", status: "pending" })

        const listed = await api.get("/store/companies/me/invites", { headers: owner.headers })
        expect(listed.data.company_invites.map(({ id }: Invite) => id)).toEqual([invite.id])

        const token = await withToken(invite.id)
        const preview = await api.post("/store/company-invites/preview", { token }, { headers: keyOnly() })
        expect(preview.data.company_invite).toMatchObject({
          company: { id: company.id, name: "Northwind" },
          email: "sam@example.test",
          status: "pending",
        })

        const sam = await signUpCustomer(api, publishableKey, "sam@example.test")
        const accepted = await api.post("/store/company-invites/accept", { token }, { headers: sam.headers })
        expect(accepted.data.employee).toMatchObject({ company_id: company.id, role: "buyer", status: "active" })

        const { data } = await getContainer()
          .resolve(ContainerRegistrationKeys.QUERY)
          .graph({ entity: "customer", fields: ["groups.id"], filters: { id: sam.customerId } })
        const [row]: GroupRow[] = data
        expect(row?.groups?.map(({ id }) => id)).toContain(company.customer_group_id)

        const again = await fail(api.post("/store/company-invites/accept", { token }, { headers: sam.headers }))
        expect(again.data.code).toBe("invite_invalid")
      })

      it("refuses buyers, duplicate invites, members of a company and the wrong account", async () => {
        expect((await fail(api.post("/store/companies/me/invites", { email: "x@example.test" }, { headers: buyer.headers }))).status).toBe(403)
        expect((await fail(api.get("/store/companies/me/invites", { headers: buyer.headers }))).status).toBe(403)

        const first = (await api.post("/store/companies/me/invites", { email: "pat@example.test" }, { headers: owner.headers })).data.company_invite
        const duplicate = await fail(api.post("/store/companies/me/invites", { email: "PAT@example.test" }, { headers: owner.headers }))
        expect(duplicate.data.code).toBe("already_invited")

        const existing = await fail(
          api.post("/store/companies/me/invites", { email: `member-${emailCount}@example.test` }, { headers: owner.headers }),
        )
        expect(existing.data.code).toBe("already_in_company")

        const admin = await member(company.id, "admin")
        const ownerInvite = await fail(
          api.post("/store/companies/me/invites", { email: "boss@example.test", role: "owner" }, { headers: admin.headers }),
        )
        expect(ownerInvite.data.code).toBe("owner_required")

        const token = await withToken(first.id)
        const stranger = await signUpCustomer(api, publishableKey, "someone-else@example.test")
        const mismatch = await fail(api.post("/store/company-invites/accept", { token }, { headers: stranger.headers }))
        expect(mismatch.data.code).toBe("invite_email_mismatch")
      })

      it("stops the old link on resend, and a revoked or expired link", async () => {
        const invite: Invite = (
          await api.post("/store/companies/me/invites", { email: "lee@example.test" }, { headers: owner.headers })
        ).data.company_invite
        const oldToken = await withToken(invite.id)
        await api.post(`/store/companies/me/invites/${invite.id}/resend`, {}, { headers: owner.headers })
        const lee = await signUpCustomer(api, publishableKey, "lee@example.test")
        expect((await fail(api.post("/store/company-invites/accept", { token: oldToken }, { headers: lee.headers }))).data.code).toBe(
          "invite_invalid",
        )

        const token = await withToken(invite.id)
        const invites: InviteService = getContainer().resolve("company")
        await invites.updateCompanyInvites({ id: invite.id, expires_at: new Date(Date.now() - 1000) })
        expect((await fail(api.post("/store/company-invites/accept", { token }, { headers: lee.headers }))).data.code).toBe(
          "invite_invalid",
        )
        const expired = await api.get("/store/companies/me/invites", { headers: owner.headers })
        expect(expired.data.company_invites).toEqual([expect.objectContaining({ id: invite.id, status: "expired" })])

        const revoked = await api.delete(`/store/companies/me/invites/${invite.id}`, { headers: owner.headers })
        expect(revoked.data.company_invite.status).toBe("revoked")
        await invites.updateCompanyInvites({ id: invite.id, expires_at: new Date(Date.now() + 60_000) })
        expect((await fail(api.post("/store/company-invites/accept", { token }, { headers: lee.headers }))).data.code).toBe(
          "invite_invalid",
        )
      })

      it("keeps each company's invites to itself", async () => {
        const invite: Invite = (
          await api.post("/store/companies/me/invites", { email: "kim@example.test" }, { headers: owner.headers })
        ).data.company_invite
        const other = await createCompany("Contoso")
        const otherOwner = await member(other.id, "owner")

        expect((await api.get("/store/companies/me/invites", { headers: otherOwner.headers })).data.company_invites).toEqual([])
        expect((await fail(api.delete(`/store/companies/me/invites/${invite.id}`, { headers: otherOwner.headers }))).status).toBe(404)
        expect(
          (await fail(api.post(`/store/companies/me/invites/${invite.id}/resend`, {}, { headers: otherOwner.headers }))).status,
        ).toBe(404)
      })
    })

    it("lets staff invite, list, resend and revoke from the admin", async () => {
      const company = await createCompany("Fabrikam")
      const path = `/admin/companies/${company.id}/invites`
      const invite: Invite = (await api.post(path, { email: "ops@example.test", role: "owner" }, { headers: adminHeaders })).data
        .company_invite
      expect(invite).toMatchObject({ role: "owner", status: "pending" })
      expect((await api.get(path, { headers: adminHeaders })).data.count).toBe(1)
      expect((await api.post(`${path}/${invite.id}/resend`, {}, { headers: adminHeaders })).data.company_invite.status).toBe("pending")
      expect((await api.delete(`${path}/${invite.id}`, { headers: adminHeaders })).data.company_invite.status).toBe("revoked")
      expect((await api.get(path, { headers: adminHeaders })).data.count).toBe(0)
      expect((await api.get(`${path}?status=revoked`, { headers: adminHeaders })).data.count).toBe(1)
    })
  },
})

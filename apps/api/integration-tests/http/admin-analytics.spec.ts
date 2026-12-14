import { medusaIntegrationTestRunner } from "@medusajs/test-utils"
import { seedAccessRolesWorkflow } from "@waylo-commerce/access-control/workflows"
import { backfillSalesFactsWorkflow } from "@waylo-commerce/analytics/workflows"
import { createAdminHeaders } from "../helpers/admin-headers"
import { checkout, createCart, createCheckoutFixture } from "../helpers/checkout-fixture"
import { signUpCustomer } from "../helpers/customer-auth"

jest.setTimeout(120 * 1000)

type MeBody = { access: { user_id: string } }
type Live = { today: { orders: number; sales: number } }

medusaIntegrationTestRunner({
  env: {},
  testSuite: ({ api, getContainer }) => {
    let admin: Record<string, string>

    const status = (request: Promise<unknown>) =>
      request.then(
        () => 200,
        (thrown: { response: { status: number } }) => thrown.response.status,
      )

    beforeEach(async () => {
      admin = await createAdminHeaders(getContainer())
      const me: MeBody = (await api.get("/admin/access-control/me", { headers: admin })).data
      await seedAccessRolesWorkflow(getContainer()).run({ input: { user_ids: [me.access.user_id] } })
    })

    it("loads the workspace and shows a placed order in the live view once the facts are built", async () => {
      const workspace = await api.get("/admin/analytics/workspace", { headers: admin })
      expect(workspace.data).toMatchObject({ read_only: false })

      const fixture = await createCheckoutFixture(getContainer())
      // Reports are in the store's default currency; the fixture sells in USD.
      const { stores } = (await api.get("/admin/stores", { headers: admin })).data
      await api.post(
        `/admin/stores/${stores[0].id}`,
        { supported_currencies: [{ currency_code: "usd", is_default: true }] },
        { headers: admin },
      )
      const buyer = await signUpCustomer(api, fixture.publishableKey, "analytics@example.test")
      const placed = await checkout(api, await createCart(api, fixture, buyer.headers), buyer.headers)
      if (placed.type !== "order") throw new Error(placed.error.message)

      for (let batch = 0; batch < 10; batch++) {
        const { result } = await backfillSalesFactsWorkflow(getContainer()).run({ input: { limit: 500 } })
        if (!result || (typeof result === "object" && "done" in result && result.done)) break
      }

      const live: Live = (await api.get("/admin/analytics/live", { headers: admin })).data
      expect(live.today.orders).toBeGreaterThanOrEqual(1)
      expect(live.today.sales).toBeGreaterThan(0)
    })

    it("keeps SQL mode off unless it's turned on", async () => {
      const sql = await api.get("/admin/analytics/sql/status", { headers: admin })
      expect(sql.data).toMatchObject({ enabled: false })
      expect(
        await status(api.post("/admin/analytics/sql", { sql: "delete from \"order\"" }, { headers: admin })),
      ).toBeGreaterThanOrEqual(400)
    })

    it("needs the analytics permission for the pages' routes", async () => {
      const staff = await createAdminHeaders(getContainer())
      const staffMe: MeBody = (await api.get("/admin/access-control/me", { headers: staff })).data
      const role: { access_role: { id: string } } = (
        await api.post("/admin/access-control/roles", { name: "Orders only", permissions: ["orders:view"] }, { headers: admin })
      ).data
      await api.post(`/admin/access-control/users/${staffMe.access.user_id}/roles`, { role_ids: [role.access_role.id] }, { headers: admin })

      expect(await status(api.get("/admin/analytics/workspace", { headers: staff }))).toBe(403)
      expect(await status(api.get("/admin/analytics/live", { headers: staff }))).toBe(403)
      expect(await status(api.get("/admin/analytics/sql/status", { headers: staff }))).toBe(403)
    })
  },
})

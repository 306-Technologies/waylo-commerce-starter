import { medusaIntegrationTestRunner } from "@medusajs/test-utils"
import { runDueOrderSchedules } from "@waylo-commerce/scheduled-orders/order-schedules/run-due-order-schedules"
import { createAdminHeaders } from "../helpers/admin-headers"
import { createCart, createCheckoutFixture } from "../helpers/checkout-fixture"
import { signUpCustomer } from "../helpers/customer-auth"

jest.setTimeout(120 * 1000)

type Fixture = Awaited<ReturnType<typeof createCheckoutFixture>>
type Headers = Record<string, string>
type ErrorResponse = { status: number; data: { code?: string; message: string } }
type Schedule = { id: string; status: string; next_run_at: string | null; is_owner: boolean; item_count: number }
type Run = { status: string; cart_id: string | null; order_id: string | null; reason_code: string | null }
type ScheduleService = {
  updateOrderSchedules: (data: { id: string; starts_at: Date; next_run_at: Date }) => Promise<unknown>
}

const HOUR = 60 * 60 * 1000

medusaIntegrationTestRunner({
  env: { ORDER_SCHEDULES_RUN: "false" },
  testSuite: ({ api, getContainer }) => {
    let fixture: Fixture
    let admin: Headers
    let emailCount = 0

    beforeEach(async () => {
      fixture = await createCheckoutFixture(getContainer())
      admin = await createAdminHeaders(getContainer())
    })

    const failure = async (request: Promise<unknown>) => {
      try {
        await request
      } catch (error) {
        const response = (error as { response?: ErrorResponse }).response
        if (!response) {
          throw error
        }
        return { status: response.status, code: response.data.code }
      }
      throw new Error("expected the request to fail")
    }

    const company = async (netTerms: boolean) => {
      const created = await api.post(
        "/admin/companies",
        { name: `Northwind ${++emailCount}`, email: `buying${emailCount}@northwind.example`, currency_code: "usd" },
        { headers: admin }
      )
      const companyId: string = created.data.company.id
      if (netTerms) {
        await api.post(
          `/admin/companies/${companyId}/credit`,
          { status: "active", terms_days: 30, credit_limit: 1000 },
          { headers: admin }
        )
      }
      return companyId
    }

    const member = async (companyId: string, role: string) => {
      const buyer = await signUpCustomer(api, fixture.publishableKey, `scheduler-${++emailCount}@example.test`)
      await api.post(`/admin/companies/${companyId}/employees`, { customer_id: buyer.customerId, role }, { headers: admin })
      return buyer
    }

    const schedule = async (headers: Headers, frequency = "weekly"): Promise<Schedule> => {
      const cartId = await createCart(api, fixture, headers, { items: [{ variant_id: fixture.variantId, quantity: 3 }] })
      const response = await api.post(
        "/store/order-schedules",
        { cart_id: cartId, name: "Weekly restock", frequency, next_run_at: new Date(Date.now() + HOUR).toISOString() },
        { headers }
      )
      expect(response.status).toBe(201)
      return response.data.order_schedule
    }

    // Moves the schedule's date into the past, then runs what the job runs.
    const runNow = async (id: string) => {
      const container = getContainer()
      const due = new Date(Date.now() - 60 * 1000)
      await container.resolve<ScheduleService>("scheduledOrder").updateOrderSchedules({
        id,
        starts_at: due,
        next_run_at: due,
      })
      return runDueOrderSchedules(container, new Date())
    }

    const runs = async (id: string, headers: Headers): Promise<Run[]> =>
      (await api.get(`/store/order-schedules/${id}/runs`, { headers })).data.runs

    it("places the order by invoice for a company with active net terms, once per date", async () => {
      const buyer = await member(await company(true), "buyer")
      const created = await schedule(buyer.headers)
      expect(created).toMatchObject({ status: "active", is_owner: true, item_count: 3 })

      const summary = await runNow(created.id)
      expect(summary).toMatchObject({ selected: 1, placed: 1 })

      const [run] = await runs(created.id, buyer.headers)
      expect(run).toMatchObject({ status: "placed", reason_code: null })
      expect(run.order_id).toEqual(expect.any(String))

      const after = (await api.get(`/store/order-schedules/${created.id}`, { headers: buyer.headers })).data
        .order_schedule
      expect(after.status).toBe("active")
      expect(new Date(after.next_run_at).getTime()).toBeGreaterThan(Date.now())

      expect(await runDueOrderSchedules(getContainer(), new Date())).toMatchObject({ selected: 0 })
      expect(await runs(created.id, buyer.headers)).toHaveLength(1)
    })

    it("keeps the cart for checkout when the company has no net terms", async () => {
      const buyer = await member(await company(false), "buyer")
      const created = await schedule(buyer.headers, "once")

      expect(await runNow(created.id)).toMatchObject({ needs_checkout: 1 })

      const [run] = await runs(created.id, buyer.headers)
      expect(run).toMatchObject({ status: "needs_checkout", reason_code: "net_terms_required", order_id: null })
      expect(run.cart_id).toEqual(expect.any(String))
      const after = (await api.get(`/store/order-schedules/${created.id}`, { headers: buyer.headers })).data
        .order_schedule
      expect(after).toMatchObject({ status: "completed", next_run_at: null })
    })

    it("lets colleagues who see company orders view, not change, and hides it from other companies", async () => {
      const companyId = await company(false)
      const owner = await member(companyId, "buyer")
      const colleague = await member(companyId, "admin")
      const outsider = await member(await company(false), "admin")
      const created = await schedule(owner.headers)

      const seen = (await api.get(`/store/order-schedules/${created.id}`, { headers: colleague.headers })).data
        .order_schedule
      expect(seen.is_owner).toBe(false)
      expect(await failure(api.post(`/store/order-schedules/${created.id}/pause`, {}, { headers: colleague.headers }))).toEqual(
        { status: 404, code: undefined }
      )
      expect(await failure(api.get(`/store/order-schedules/${created.id}`, { headers: outsider.headers }))).toEqual({
        status: 404,
        code: undefined,
      })
    })

    it("needs shop to schedule, but anyone can stop their own schedule", async () => {
      const companyId = await company(false)
      const viewer = await member(companyId, "viewer")
      const cartId = await createCart(api, fixture, viewer.headers)
      const refused = await failure(
        api.post(
          "/store/order-schedules",
          { cart_id: cartId, name: "Nope", frequency: "weekly", next_run_at: new Date(Date.now() + HOUR).toISOString() },
          { headers: viewer.headers }
        )
      )
      expect(refused).toEqual({ status: 403, code: "permission_denied" })

      const buyer = await member(companyId, "buyer")
      const created = await schedule(buyer.headers)
      const paused = (await api.post(`/store/order-schedules/${created.id}/pause`, {}, { headers: buyer.headers })).data
      expect(paused.order_schedule.status).toBe("paused")
      const resumed = (await api.post(`/store/order-schedules/${created.id}/resume`, {}, { headers: buyer.headers }))
        .data
      expect(resumed.order_schedule.status).toBe("active")
      const canceled = (await api.delete(`/store/order-schedules/${created.id}`, { headers: buyer.headers })).data
      expect(canceled.order_schedule).toMatchObject({ status: "canceled", next_run_at: null })
      expect(await failure(api.post(`/store/order-schedules/${created.id}/resume`, {}, { headers: buyer.headers }))).toEqual(
        { status: 400, code: undefined }
      )
    })

    it("lists every schedule for merchants and lets them pause one", async () => {
      const buyer = await member(await company(true), "buyer")
      const created = await schedule(buyer.headers)

      const list = (await api.get("/admin/order-schedules?status=active", { headers: admin })).data
      expect(list.order_schedules.map((row: { id: string }) => row.id)).toContain(created.id)

      const paused = (await api.post(`/admin/order-schedules/${created.id}/pause`, {}, { headers: admin })).data
      expect(paused.order_schedule.status).toBe("paused")
    })
  },
})

import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { createStockLocationsWorkflow } from "@medusajs/medusa/core-flows"
import { medusaIntegrationTestRunner } from "@medusajs/test-utils"
import { seedAccessRolesWorkflow } from "@waylo-commerce/access-control/workflows"
import catalog from "../fixtures/test-catalog.json"
import { createAdminHeaders } from "../helpers/admin-headers"
import { checkout, createCart, createCheckoutFixture } from "../helpers/checkout-fixture"
import { signUpCustomer } from "../helpers/customer-auth"

jest.setTimeout(180 * 1000)

type SourceRef = { source_system: string; source_id: string }
type Price = { currency_code: string; amount: number; variant_id?: string | null }
type Item = {
  id: string
  deleted: boolean
  deleted_at?: string
  updated_at: string
  title?: string
  name?: string
  source_references?: SourceRef[]
  category_ids?: string[]
  group_ids?: string[]
  sku?: string | null
  variant_ids?: string[]
  inventory_item_id?: string
  location_id?: string
  rules?: { attribute: string; value: unknown }[]
  prices?: Price[]
  employees?: { customer_id: string; role: string }[]
  customer_id?: string | null
  draft_order_id?: string
  currency_code?: string | null
  total?: number | null
  items?: { variant_id: string | null; quantity: number; unit_price: number }[]
  variants?: { id: string; sku: string | null; prices: Price[]; inventory_items: { inventory_item_id: string }[]; source_references: SourceRef[] }[]
}
type Page = { entity: string; items: Item[]; limit: number; next_cursor: string | null; has_more: boolean }
type MeBody = { access: { user_id: string } }
type BatchResult = { results: { source_id: string; id: string | null }[] }
type IdRow = { id: string }
type QuoteService = { createQuotes: (data: Record<string, unknown>) => Promise<{ id: string }> }

const SOURCE = catalog.source_system
const ENTITIES = {
  products: "product",
  "product-categories": "product_category",
  "price-lists": "price_list",
  "customer-groups": "customer_group",
  customers: "customer",
  "inventory-levels": "inventory_level",
  companies: "company",
} as const

medusaIntegrationTestRunner({
  env: {},
  testSuite: ({ api, getContainer }) => {
    let admin: Record<string, string>
    let locationId: string

    const status = (request: Promise<unknown>) =>
      request.then(
        () => 200,
        (thrown: { response: { status: number } }) => thrown.response.status,
      )

    const sync = async (path: string, items: unknown[]): Promise<BatchResult> =>
      (await api.post(`/admin/data-sync/${path}`, { source_system: SOURCE, items }, { headers: admin })).data

    const exportAll = async (entity: string, params: Record<string, string> = {}) => {
      const items: Item[] = []
      let cursor: string | null = null
      let pages = 0
      do {
        const query = new URLSearchParams({ ...params, limit: "2", ...(cursor ? { cursor } : {}) })
        const page: Page = (await api.get(`/admin/data-sync/export/${entity}?${query}`, { headers: admin })).data
        expect(page.items.length).toBeLessThanOrEqual(2)
        items.push(...page.items)
        cursor = page.has_more ? page.next_cursor : null
        pages++
      } while (cursor && pages < 200)
      return items
    }

    // Replays the export into an empty copy, the way a connected system would.
    const rebuild = (items: Item[]) => {
      const copy = new Map<string, Item>()
      for (const item of items) {
        if (item.deleted) copy.delete(item.id)
        else copy.set(item.id, item)
      }
      return copy
    }

    const liveIds = async (entity: string) => {
      const { data } = await getContainer().resolve(ContainerRegistrationKeys.QUERY).graph({ entity, fields: ["id"] })
      const rows: IdRow[] = data
      return rows.map(({ id }) => id).sort()
    }

    beforeEach(async () => {
      const container = getContainer()
      admin = await createAdminHeaders(container)
      const me: MeBody = (await api.get("/admin/access-control/me", { headers: admin })).data
      await seedAccessRolesWorkflow(container).run({ input: { user_ids: [me.access.user_id] } })
      const {
        result: [location],
      } = await createStockLocationsWorkflow(container).run({ input: { locations: [{ name: "Test warehouse" }] } })
      locationId = location.id
    })

    it("rebuilds the tenant from the export alone, deleted records included", async () => {
      const groups = await sync("customer-groups", catalog.customer_groups)
      const products = await sync("products", catalog.products)
      await sync("prices", catalog.prices)
      await sync(
        "inventory-levels",
        catalog.stock.map(({ source_id, stocked_quantity }) => ({ source_id, levels: [{ location_id: locationId, stocked_quantity }] })),
      )
      const productId = (sourceId: string) => products.results.find(({ source_id }) => source_id === sourceId)?.id ?? ""
      const wholesaleId = groups.results.find(({ source_id }) => source_id === "GRP-WHOLESALE")?.id ?? ""
      const distributorId = groups.results.find(({ source_id }) => source_id === "GRP-DISTRIBUTOR")?.id ?? ""

      const category = (await api.post("/admin/product-categories", { name: "Safety" }, { headers: admin })).data.product_category
      await api.post(`/admin/products/${productId("ITEM-GLOVE")}`, { categories: [{ id: category.id }] }, { headers: admin })
      const customer = (await api.post("/admin/customers", { email: "buyer@example.test", first_name: "Sam" }, { headers: admin })).data.customer
      await api.post(`/admin/customer-groups/${wholesaleId}/customers`, { add: [customer.id] }, { headers: admin })
      const gloveS = (await exportAll("products")).find(({ id }) => id === productId("ITEM-GLOVE"))?.variants?.find(
        ({ sku }) => sku === "TC-GLOVE-S",
      )
      const priceList = (
        await api.post(
          "/admin/price-lists",
          {
            title: "Wholesale",
            description: "Wholesale prices",
            rules: { "customer.groups.id": [wholesaleId] },
            prices: [{ variant_id: gloveS?.id ?? "", currency_code: "usd", amount: 7.5, min_quantity: 10 }],
          },
          { headers: admin },
        )
      ).data.price_list
      const company = (await api.post("/admin/companies", { name: "Northwind Supply", email: "purchasing@northwind.example" }, { headers: admin }))
        .data.company

      await api.delete(`/admin/products/${productId("ITEM-TAPE")}`, { headers: admin })
      await api.delete(`/admin/customer-groups/${distributorId}`, { headers: admin })

      const exported = Object.fromEntries(
        await Promise.all(Object.keys(ENTITIES).map(async (entity) => [entity, await exportAll(entity)] as const)),
      )
      for (const [entity, queryEntity] of Object.entries(ENTITIES)) {
        const items = exported[entity]
        expect([...rebuild(items).keys()].sort()).toEqual(await liveIds(queryEntity))
        expect(new Set(items.map(({ id }) => id)).size).toBe(items.length)
        const times = items.map(({ updated_at }) => updated_at)
        expect(times).toEqual([...times].sort())
      }

      expect(exported.products).toContainEqual(expect.objectContaining({ id: productId("ITEM-TAPE"), deleted: true, deleted_at: expect.any(String) }))
      expect(exported["customer-groups"]).toContainEqual(expect.objectContaining({ id: distributorId, deleted: true }))

      const copy = rebuild(exported.products)
      expect(copy.size).toBe(catalog.products.length - 1)
      const glove = copy.get(productId("ITEM-GLOVE"))
      expect(glove?.source_references).toEqual([{ source_system: SOURCE, source_id: "ITEM-GLOVE" }])
      expect(glove?.category_ids).toEqual([category.id])
      const gloveL = glove?.variants?.find(({ sku }) => sku === "TC-GLOVE-L")
      expect(gloveL?.source_references).toEqual([{ source_system: SOURCE, source_id: "ITEM-GLOVE-L" }])
      expect(gloveL?.prices).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ currency_code: "usd", amount: 9 }),
          expect.objectContaining({ currency_code: "eur", amount: 8.4 }),
        ]),
      )
      expect(glove?.variants?.find(({ sku }) => sku === "TC-GLOVE-S")?.prices).not.toContainEqual(
        expect.objectContaining({ amount: 7.5 }),
      )

      expect(rebuild(exported["customer-groups"]).get(wholesaleId)?.source_references).toEqual([
        { source_system: SOURCE, source_id: "GRP-WHOLESALE" },
      ])
      expect(rebuild(exported.customers).get(customer.id)?.group_ids).toEqual([wholesaleId])
      expect(rebuild(exported["price-lists"]).get(priceList.id)).toMatchObject({
        rules: [{ attribute: "customer.groups.id", value: [wholesaleId] }],
        prices: [expect.objectContaining({ variant_id: gloveS?.id, currency_code: "usd", amount: 7.5, min_quantity: 10 })],
      })
      expect(rebuild(exported["product-categories"]).get(category.id)).toMatchObject({ name: "Safety" })
      expect(rebuild(exported.companies).get(company.id)).toMatchObject({ name: "Northwind Supply", employees: [] })

      const gloveLevel = [...rebuild(exported["inventory-levels"]).values()].find(({ sku }) => sku === "TC-GLOVE-L")
      expect(gloveLevel).toMatchObject({
        inventory_item_id: gloveL?.inventory_items[0]?.inventory_item_id,
        variant_ids: [gloveL?.id],
        location_id: locationId,
      })
    })

    it("exports placed orders and quotes, and leaves draft orders out", async () => {
      const fixture = await createCheckoutFixture(getContainer())
      const buyer = await signUpCustomer(api, fixture.publishableKey, "orders@example.test")
      const placed = await checkout(api, await createCart(api, fixture, buyer.headers), buyer.headers)
      if (placed.type !== "order") throw new Error(placed.error.message)
      const draft = (
        await api.post(
          "/admin/draft-orders",
          {
            email: "draft@example.test",
            region_id: fixture.regionId,
            sales_channel_id: fixture.salesChannelId,
            items: [{ variant_id: fixture.variantId, quantity: 2 }],
          },
          { headers: admin },
        )
      ).data.draft_order
      const quotes: QuoteService = getContainer().resolve("quote")
      const quote = await quotes.createQuotes({
        company_id: "comp_test",
        customer_id: buyer.customerId,
        draft_order_id: draft.id,
        order_change_id: "ordch_test",
        cart_id: "cart_test",
      })

      const orders = [...rebuild(await exportAll("orders")).values()]
      expect(orders.map(({ id }) => id)).toEqual([placed.order.id])
      expect(orders[0]).toMatchObject({
        customer_id: buyer.customerId,
        total: expect.any(Number),
        items: [expect.objectContaining({ variant_id: fixture.variantId, quantity: 1, unit_price: expect.any(Number) })],
      })

      const exportedQuotes = [...rebuild(await exportAll("quotes")).values()]
      expect(exportedQuotes).toEqual([
        expect.objectContaining({
          id: quote.id,
          draft_order_id: draft.id,
          currency_code: "usd",
          items: [expect.objectContaining({ variant_id: fixture.variantId, quantity: 2 })],
        }),
      ])
    })

    it("narrows to records changed after updated_after", async () => {
      const groups = await sync("customer-groups", catalog.customer_groups)
      await sync("products", catalog.products)
      await new Promise((resolve) => setTimeout(resolve, 20))
      const since = new Date().toISOString()
      await new Promise((resolve) => setTimeout(resolve, 20))

      const label = catalog.products.find(({ source_id }) => source_id === "ITEM-LABEL")
      if (!label) throw new Error("ITEM-LABEL is missing from the test catalog")
      const renamed = await sync("products", [{ ...label, title: "Thermal labels, 4x6" }])
      const distributorId = groups.results.find(({ source_id }) => source_id === "GRP-DISTRIBUTOR")?.id ?? ""
      await api.delete(`/admin/customer-groups/${distributorId}`, { headers: admin })

      expect((await exportAll("products")).length).toBe(catalog.products.length)
      expect(await exportAll("products", { updated_after: since })).toEqual([
        expect.objectContaining({ id: renamed.results[0].id, deleted: false, title: "Thermal labels, 4x6" }),
      ])
      expect(await exportAll("customer-groups", { updated_after: since })).toEqual([
        expect.objectContaining({ id: distributorId, deleted: true }),
      ])
    })

    it("needs data_sync:view and refuses unknown entities and cursors", async () => {
      expect(await status(api.get("/admin/data-sync/export/customers"))).toBe(401)
      expect(await status(api.get("/admin/data-sync/export/invoices", { headers: admin }))).toBe(404)
      expect(await status(api.get("/admin/data-sync/export/customers?cursor=nope", { headers: admin }))).toBe(400)
      expect(await status(api.get("/admin/data-sync/export/customers?limit=501", { headers: admin }))).toBe(400)

      const staff = await createAdminHeaders(getContainer())
      const staffMe: MeBody = (await api.get("/admin/access-control/me", { headers: staff })).data
      const role: { access_role: { id: string } } = (
        await api.post("/admin/access-control/roles", { name: "Customer service", permissions: ["customers:view", "data_sync:edit"] }, { headers: admin })
      ).data
      await api.post(`/admin/access-control/users/${staffMe.access.user_id}/roles`, { role_ids: [role.access_role.id] }, { headers: admin })
      expect(await status(api.get("/admin/data-sync/export/customers", { headers: staff }))).toBe(403)
    })
  },
})

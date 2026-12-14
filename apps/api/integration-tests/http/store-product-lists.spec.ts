import { medusaIntegrationTestRunner } from "@medusajs/test-utils"
import { createAdminHeaders } from "../helpers/admin-headers"
import { createCheckoutFixture } from "../helpers/checkout-fixture"
import { signUpCustomer } from "../helpers/customer-auth"

jest.setTimeout(90 * 1000)

type Fixture = Awaited<ReturnType<typeof createCheckoutFixture>>
type Headers = Record<string, string>
type ErrorResponse = { status: number; data: { code?: string; message: string } }
type ProductList = { id: string; name: string; shared: boolean; is_owner: boolean; company_id: string | null; item_count: number }
type ProductListItem = { id: string; variant_id: string; title: string | null; quantity: number; available: boolean }
type ProductListDetail = ProductList & { items: ProductListItem[] }

medusaIntegrationTestRunner({
  env: {},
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

    const createCompany = async (name: string) =>
      (await api.post("/admin/companies", { name, email: `buying@${name.toLowerCase()}.example` }, { headers: admin })).data
        .company.id as string

    const member = async (companyId: string, role: string) => {
      const buyer = await signUpCustomer(api, fixture.publishableKey, `lister-${++emailCount}@example.test`)
      await api.post(`/admin/companies/${companyId}/employees`, { customer_id: buyer.customerId, role }, { headers: admin })
      return buyer
    }

    const create = async (headers: Headers, name: string): Promise<ProductList> =>
      (await api.post("/store/product-lists", { name }, { headers })).data.product_list

    const addItems = async (
      headers: Headers,
      id: string,
      items: { variant_id: string; quantity?: number; note?: string }[]
    ): Promise<ProductListDetail> => (await api.post(`/store/product-lists/${id}/items`, { items }, { headers })).data.product_list

    const list = async (headers: Headers): Promise<ProductList[]> =>
      (await api.get("/store/product-lists", { headers })).data.product_lists

    const secondVariant = async () => {
      const { product } = (
        await api.post(
          "/admin/products",
          {
            title: "Floor mop",
            status: "published",
            options: [{ title: "Size", values: ["Default"] }],
            variants: [
              {
                title: "Default",
                options: { Size: "Default" },
                manage_inventory: false,
                prices: [{ amount: 25, currency_code: "usd" }],
              },
            ],
            sales_channels: [{ id: fixture.salesChannelId }],
          },
          { headers: admin }
        )
      ).data
      return { productId: product.id as string, variantId: product.variants[0].id as string }
    }

    it("creates a list, adds and changes items, and deletes it", async () => {
      const buyer = await signUpCustomer(api, fixture.publishableKey, `lister-${++emailCount}@example.test`)
      const created = await create(buyer.headers, "Cleaning")
      expect(created).toEqual(expect.objectContaining({ name: "Cleaning", shared: false, is_owner: true, item_count: 0 }))

      const added = await addItems(buyer.headers, created.id, [{ variant_id: fixture.variantId, quantity: 12, note: "Blue" }])
      expect(added.items).toEqual([
        expect.objectContaining({ variant_id: fixture.variantId, title: "Shop towel", quantity: 12, available: true }),
      ])

      const again = await addItems(buyer.headers, created.id, [{ variant_id: fixture.variantId, quantity: 4 }])
      expect(again.items).toEqual([expect.objectContaining({ id: added.items[0].id, quantity: 4 })])

      expect(
        await failure(
          api.post(`/store/product-lists/${created.id}/items`, { items: [{ variant_id: "variant_missing" }] }, { headers: buyer.headers })
        )
      ).toEqual(expect.objectContaining({ status: 400 }))

      const itemId = added.items[0].id
      const changed = await api.post(
        `/store/product-lists/${created.id}/items/${itemId}`,
        { quantity: 30 },
        { headers: buyer.headers }
      )
      expect(changed.data.product_list.items).toEqual([expect.objectContaining({ id: itemId, quantity: 30 })])

      const removed = await api.delete(`/store/product-lists/${created.id}/items/${itemId}`, { headers: buyer.headers })
      expect(removed.data).toEqual(
        expect.objectContaining({ id: itemId, object: "product_list_item", deleted: true, parent: expect.objectContaining({ items: [] }) })
      )

      await api.post(`/store/product-lists/${created.id}`, { name: "Weekly cleaning" }, { headers: buyer.headers })
      expect(await list(buyer.headers)).toEqual([expect.objectContaining({ id: created.id, name: "Weekly cleaning" })])

      const deleted = await api.delete(`/store/product-lists/${created.id}`, { headers: buyer.headers })
      expect(deleted.data).toEqual({ id: created.id, object: "product_list", deleted: true })
      expect(await list(buyer.headers)).toEqual([])

      const customerLists = await api.get(`/admin/customers/${buyer.customerId}/product-lists`, { headers: admin })
      expect(customerLists.data).toEqual(expect.objectContaining({ product_lists: [], count: 0 }))
    })

    it("shares a list with colleagues, who read, copy and add it to their cart, and hides it elsewhere", async () => {
      const companyId = await createCompany("Northwind")
      const owner = await member(companyId, "buyer")
      const colleague = await member(companyId, "buyer")
      const viewer = await member(companyId, "viewer")
      const outsider = await member(await createCompany("Contoso"), "buyer")
      const mop = await secondVariant()

      const created = await create(owner.headers, "Restock")
      expect(created.company_id).toBe(companyId)
      await addItems(owner.headers, created.id, [
        { variant_id: fixture.variantId, quantity: 3 },
        { variant_id: mop.variantId, quantity: 2 },
      ])

      expect(await list(colleague.headers)).toEqual([])
      expect(await failure(api.get(`/store/product-lists/${created.id}`, { headers: colleague.headers }))).toEqual(
        expect.objectContaining({ status: 404 })
      )

      const shared = await api.post(`/store/product-lists/${created.id}`, { shared: true }, { headers: owner.headers })
      expect(shared.data.product_list).toEqual(expect.objectContaining({ shared: true, item_count: 2 }))

      expect(await list(colleague.headers)).toEqual([expect.objectContaining({ id: created.id, is_owner: false })])
      const read = (await api.get(`/store/product-lists/${created.id}`, { headers: colleague.headers })).data.product_list
      expect(read.items).toHaveLength(2)

      expect(await list(outsider.headers)).toEqual([])
      expect(await failure(api.get(`/store/product-lists/${created.id}`, { headers: outsider.headers }))).toEqual(
        expect.objectContaining({ status: 404 })
      )
      expect(
        await failure(api.post(`/store/product-lists/${created.id}`, { name: "Mine now" }, { headers: colleague.headers }))
      ).toEqual(expect.objectContaining({ status: 404 }))

      const viewerCart = (await api.post("/store/carts", { region_id: fixture.regionId }, { headers: viewer.headers })).data
        .cart.id as string
      expect(
        await failure(
          api.post(`/store/product-lists/${created.id}/add-to-cart`, { cart_id: viewerCart }, { headers: viewer.headers })
        )
      ).toEqual({ status: 403, code: "permission_denied" })

      await api.post(`/admin/products/${mop.productId}`, { status: "draft" }, { headers: admin })

      const cartId = (await api.post("/store/carts", { region_id: fixture.regionId }, { headers: colleague.headers })).data
        .cart.id as string
      const added = await api.post(
        `/store/product-lists/${created.id}/add-to-cart`,
        { cart_id: cartId },
        { headers: colleague.headers }
      )
      expect(added.data).toEqual({
        cart_id: cartId,
        added: 1,
        results: [
          expect.objectContaining({ variant_id: fixture.variantId, quantity: 3, status: "added" }),
          expect.objectContaining({ variant_id: mop.variantId, quantity: 2, status: "unavailable" }),
        ],
      })
      const cart = (await api.get(`/store/carts/${cartId}`, { headers: colleague.headers })).data.cart
      expect(cart.items).toEqual([expect.objectContaining({ variant_id: fixture.variantId, quantity: 3 })])

      const copy = await api.post(`/store/product-lists/${created.id}/copy`, {}, { headers: colleague.headers })
      expect(copy.status).toBe(201)
      expect(copy.data.product_list).toEqual(
        expect.objectContaining({ name: "Restock", is_owner: true, shared: false, item_count: 2 })
      )

      await api.post(`/store/product-lists/${created.id}`, { shared: false }, { headers: owner.headers })
      expect((await list(colleague.headers)).map(({ id }) => id)).toEqual([copy.data.product_list.id])

      const ownerLists = await api.get(`/admin/customers/${owner.customerId}/product-lists`, { headers: admin })
      expect(ownerLists.data).toEqual(
        expect.objectContaining({ product_lists: [expect.objectContaining({ id: created.id, item_count: 2 })], count: 1 })
      )
    })

    it("refuses sharing without a company", async () => {
      const loner = await signUpCustomer(api, fixture.publishableKey, `lister-${++emailCount}@example.test`)
      const created = await create(loner.headers, "Solo")
      expect(created.company_id).toBeNull()
      expect(await failure(api.post(`/store/product-lists/${created.id}`, { shared: true }, { headers: loner.headers }))).toEqual(
        expect.objectContaining({ status: 404 })
      )
    })
  },
})

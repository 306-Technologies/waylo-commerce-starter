jest.mock("@waylo-commerce/company/membership", () => ({
  assertCompanyPermission: jest.fn(),
  getCompanyMembership: jest.fn(),
}))
jest.mock("../projections/product-list", () => ({
  listAdminProductLists: jest.fn(async (_container: unknown, rows: { id: string }[]) => rows.map(({ id }) => ({ id }))),
  listProductListSummaries: jest.fn(async (_container: unknown, rows: { id: string }[]) => rows.map(({ id }) => ({ id }))),
  retrieveProductListSummary: jest.fn(async (_container: unknown, row: { id: string }) => ({ id: row.id })),
}))
const run = jest.fn()
jest.mock("../../workflows/create-product-list", () => ({ createProductListWorkflow: () => ({ run }) }))
jest.mock("../../workflows/add-product-list-to-cart", () => ({ addProductListToCartWorkflow: () => ({ run }) }))

import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { getCompanyMembership } from "@waylo-commerce/company/membership"
import { GET as listCustomerLists } from "../admin/customers/[id]/product-lists/route"
import { POST as addToCart } from "../store/product-lists/[id]/add-to-cart/route"
import { GET as listLists, POST as createList } from "../store/product-lists/route"

const responder = () => {
  const res = { status: jest.fn(), json: jest.fn() }
  res.status.mockReturnValue(res)
  return res
}

const request = <Body = unknown, Query = Record<string, unknown>>(
  scope: Record<string, unknown>,
  extra: Record<string, unknown> = {}
) =>
  ({
    scope: { resolve: (key: string) => scope[key] },
    auth_context: { actor_id: "cus_1" },
    params: { id: "plist_1" },
    ...extra,
  }) as unknown as AuthenticatedMedusaRequest<Body, Query>

describe("GET /store/product-lists", () => {
  it("lists the buyer's own lists, then colleagues' shared ones without repeating their own", async () => {
    jest.mocked(getCompanyMembership).mockResolvedValue({ company_id: "comp_1", status: "active" } as never)
    const listProductLists = jest
      .fn()
      .mockResolvedValueOnce([{ id: "plist_own", customer_id: "cus_1" }])
      .mockResolvedValueOnce([
        { id: "plist_own", customer_id: "cus_1" },
        { id: "plist_shared", customer_id: "cus_2" },
      ])
    const res = responder()

    await listLists(request({ productList: { listProductLists } }), res as unknown as MedusaResponse)

    expect(listProductLists).toHaveBeenNthCalledWith(1, { customer_id: "cus_1" }, { order: { updated_at: "DESC" } })
    expect(listProductLists).toHaveBeenNthCalledWith(
      2,
      { company_id: "comp_1", shared: true },
      { order: { updated_at: "DESC" } }
    )
    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.json).toHaveBeenCalledWith({ product_lists: [{ id: "plist_own" }, { id: "plist_shared" }] })
  })

  it("only reads own lists without an active company", async () => {
    jest.mocked(getCompanyMembership).mockResolvedValue({ company_id: "comp_1", status: "invited" } as never)
    const listProductLists = jest.fn().mockResolvedValue([])
    const res = responder()

    await listLists(request({ productList: { listProductLists } }), res as unknown as MedusaResponse)

    expect(listProductLists).toHaveBeenCalledTimes(1)
    expect(res.json).toHaveBeenCalledWith({ product_lists: [] })
  })
})

describe("POST /store/product-lists", () => {
  it("creates the list for the signed-in buyer and returns 201", async () => {
    run.mockResolvedValue({ result: { id: "plist_new" } })
    const res = responder()

    await createList(request({}, { validatedBody: { name: "Cleaning" } }), res as unknown as MedusaResponse)

    expect(run).toHaveBeenCalledWith({ input: { name: "Cleaning", customer_id: "cus_1" } })
    expect(res.status).toHaveBeenCalledWith(201)
    expect(res.json).toHaveBeenCalledWith({ product_list: { id: "plist_new" } })
  })
})

describe("POST /store/product-lists/:id/add-to-cart", () => {
  it("passes the list, buyer, cart and selection to the workflow and returns its results", async () => {
    const result = { cart_id: "cart_1", added: 1, results: [] }
    run.mockResolvedValue({ result })
    const res = responder()

    await addToCart(
      request({}, { validatedBody: { cart_id: "cart_1", item_ids: ["plitem_1"] } }),
      res as unknown as MedusaResponse
    )

    expect(run).toHaveBeenCalledWith({
      input: { id: "plist_1", customer_id: "cus_1", cart_id: "cart_1", item_ids: ["plitem_1"] },
    })
    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.json).toHaveBeenCalledWith(result)
  })
})

describe("GET /admin/customers/:id/product-lists", () => {
  it("is 404 for an unknown customer", async () => {
    const graph = jest.fn().mockResolvedValue({ data: [] })
    const res = responder()

    await expect(
      listCustomerLists(
        request({ query: { graph } }, { params: { id: "cus_missing" }, queryConfig: { pagination: {} } }),
        res as unknown as MedusaResponse
      )
    ).rejects.toThrow("Customer with id cus_missing was not found")
  })

  it("pages the customer's lists, most recently changed first", async () => {
    const graph = jest.fn().mockResolvedValue({ data: [{ id: "cus_1" }] })
    const listAndCountProductLists = jest.fn().mockResolvedValue([[{ id: "plist_1" }], 11])
    const res = responder()

    await listCustomerLists(
      request(
        { query: { graph }, productList: { listAndCountProductLists } },
        { params: { id: "cus_1" }, queryConfig: { pagination: { skip: 10, take: 10 } } }
      ),
      res as unknown as MedusaResponse
    )

    expect(listAndCountProductLists).toHaveBeenCalledWith(
      { customer_id: "cus_1" },
      { order: { updated_at: "DESC" }, skip: 10, take: 10 }
    )
    expect(res.json).toHaveBeenCalledWith({ product_lists: [{ id: "plist_1" }], count: 11, limit: 10, offset: 10 })
  })
})

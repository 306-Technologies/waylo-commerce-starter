jest.mock("@waylo-commerce/company/membership", () => ({
  assertCompanyPermission: jest.fn(),
  getCompanyMembership: jest.fn(),
}))

import { assertCompanyPermission } from "@waylo-commerce/company/membership"
import { assertCanShop, assertOwner, type ProductListAccess, type ProductListRow, productListRole } from "../access"

const productList = { customer_id: "cus_owner", company_id: "comp_1", shared: true }
const colleague = { company_id: "comp_1", status: "active" as const }

const access = (role: ProductListAccess["role"]): ProductListAccess => ({
  product_list: { id: "plist_1" } as ProductListRow,
  role,
  membership: null,
})

describe("productListRole", () => {
  it("gives the owner access whether or not the list is shared", () => {
    expect(productListRole({ ...productList, shared: false }, "cus_owner", null)).toBe("owner")
  })

  it("lets an active colleague in the same company see a shared list", () => {
    expect(productListRole(productList, "cus_other", colleague)).toBe("colleague")
  })

  it("hides an unshared list from colleagues", () => {
    expect(productListRole({ ...productList, shared: false }, "cus_other", colleague)).toBeNull()
  })

  it("hides a shared list from another company, from inactive employees and without a company", () => {
    expect(productListRole(productList, "cus_other", { ...colleague, company_id: "comp_2" })).toBeNull()
    expect(productListRole(productList, "cus_other", { ...colleague, status: "invited" })).toBeNull()
    expect(productListRole(productList, "cus_other", null)).toBeNull()
    expect(productListRole({ ...productList, company_id: null }, "cus_other", colleague)).toBeNull()
  })
})

describe("assertCanShop", () => {
  beforeEach(() => jest.mocked(assertCompanyPermission).mockClear())

  it("lets the owner through without a permission check", () => {
    assertCanShop(access("owner"))
    expect(assertCompanyPermission).not.toHaveBeenCalled()
  })

  it("needs shop in an active company from a colleague", () => {
    assertCanShop(access("colleague"))
    expect(assertCompanyPermission).toHaveBeenCalledWith(null, { permission: "shop", requireActiveCompany: true })
  })
})

describe("assertOwner", () => {
  it("is 404 for a colleague", () => {
    expect(() => assertOwner(access("owner"))).not.toThrow()
    expect(() => assertOwner(access("colleague"))).toThrow("Product list with id plist_1 was not found")
  })
})

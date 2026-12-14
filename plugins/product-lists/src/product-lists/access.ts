import type { MedusaContainer } from "@medusajs/framework/types"
import { MedusaError } from "@medusajs/framework/utils"
import { assertCompanyPermission, getCompanyMembership } from "@waylo-commerce/company/membership"
import type { CompanyMembership } from "@waylo-commerce/types"
import { PRODUCT_LIST_MODULE } from "../modules/product-list"
import type ProductListModuleService from "../modules/product-list/service"

export type ProductListRow = Awaited<ReturnType<ProductListModuleService["listProductLists"]>>[number]

export type ProductListItemRow = Awaited<ReturnType<ProductListModuleService["listProductListItems"]>>[number]

export type ProductListRole = "owner" | "colleague"

export type ProductListAccess = { product_list: ProductListRow; role: ProductListRole; membership: CompanyMembership | null }

export const productListService = (container: MedusaContainer) =>
  container.resolve<ProductListModuleService>(PRODUCT_LIST_MODULE)

// Colleagues see a list only while it is shared and they are active employees of the company it was shared in.
export function productListRole(
  productList: Pick<ProductListRow, "customer_id" | "company_id" | "shared">,
  customerId: string,
  membership: Pick<CompanyMembership, "company_id" | "status"> | null
): ProductListRole | null {
  if (productList.customer_id === customerId) {
    return "owner"
  }
  if (
    productList.shared &&
    productList.company_id &&
    membership?.status === "active" &&
    membership.company_id === productList.company_id
  ) {
    return "colleague"
  }
  return null
}

export function productListNotFound(id: string): MedusaError {
  return new MedusaError(MedusaError.Types.NOT_FOUND, `Product list with id ${id} was not found`)
}

export function productListItemNotFound(id: string): MedusaError {
  return new MedusaError(MedusaError.Types.NOT_FOUND, `Product list item with id ${id} was not found`)
}

export async function retrieveProductListAccess(
  container: MedusaContainer,
  id: string,
  customerId: string
): Promise<ProductListAccess> {
  const [[productList], membership] = await Promise.all([
    productListService(container).listProductLists({ id }),
    getCompanyMembership(container, customerId),
  ])
  const role = productList ? productListRole(productList, customerId, membership) : null
  if (!productList || !role) {
    throw productListNotFound(id)
  }
  return { product_list: productList, role, membership }
}

// The owner can always use their list. A colleague needs `shop` in an active company, as for any purchase.
export function assertCanShop(access: ProductListAccess): void {
  if (access.role === "colleague") {
    assertCompanyPermission(access.membership, { permission: "shop", requireActiveCompany: true })
  }
}

export function assertOwner(access: ProductListAccess): void {
  if (access.role !== "owner") {
    throw productListNotFound(access.product_list.id)
  }
}

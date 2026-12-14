import type { AdminApiOperations } from "@waylo-commerce/types"
import { sdk } from "../../lib/sdk"

export type ListCompanySavedCartsResponse =
  AdminApiOperations["adminListCompanySavedCarts"]["responses"]["200"]["content"]["application/json"]

export type AdminSavedCart = ListCompanySavedCartsResponse["saved_carts"][number]

export type CompanySavedCartResponse =
  AdminApiOperations["adminGetCompanySavedCart"]["responses"]["200"]["content"]["application/json"]

export type AdminSavedCartDetail = CompanySavedCartResponse["saved_cart"]

export const companySavedCartsApi = {
  list: (companyId: string, query: { limit: number; offset: number }) =>
    sdk.client.fetch<ListCompanySavedCartsResponse>(`/admin/companies/${companyId}/saved-carts`, { query }),
  retrieve: (companyId: string, savedCartId: string) =>
    sdk.client.fetch<CompanySavedCartResponse>(`/admin/companies/${companyId}/saved-carts/${savedCartId}`),
}

import type { AdminApiOperations } from "@waylo-commerce/types"
import { sdk } from "../../lib/sdk"

export type ListCustomerProductListsResponse =
  AdminApiOperations["adminListCustomerProductLists"]["responses"]["200"]["content"]["application/json"]

export type AdminProductList = ListCustomerProductListsResponse["product_lists"][number]

export const customerProductListsApi = {
  list: (customerId: string, query: { limit: number; offset: number }) =>
    sdk.client.fetch<ListCustomerProductListsResponse>(`/admin/customers/${customerId}/product-lists`, { query }),
}

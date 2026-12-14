import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { customerProductListsApi } from "./api"
import { customerProductListKeys } from "./query-keys"

export function useCustomerProductLists(customerId: string, query: { limit: number; offset: number }) {
  return useQuery({
    queryKey: customerProductListKeys.list(customerId, query),
    queryFn: () => customerProductListsApi.list(customerId, query),
    placeholderData: keepPreviousData,
  })
}

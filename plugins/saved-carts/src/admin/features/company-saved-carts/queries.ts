import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { companySavedCartsApi } from "./api"
import { companySavedCartKeys } from "./query-keys"

export function useCompanySavedCarts(companyId: string, query: { limit: number; offset: number }) {
  return useQuery({
    queryKey: companySavedCartKeys.list(companyId, query),
    queryFn: () => companySavedCartsApi.list(companyId, query),
    placeholderData: keepPreviousData,
  })
}

export function useCompanySavedCart(companyId: string, savedCartId: string) {
  return useQuery({
    queryKey: companySavedCartKeys.detail(companyId, savedCartId),
    queryFn: () => companySavedCartsApi.retrieve(companyId, savedCartId),
  })
}

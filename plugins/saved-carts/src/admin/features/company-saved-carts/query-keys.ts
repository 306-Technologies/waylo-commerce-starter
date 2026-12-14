export const companySavedCartKeys = {
  all: ["company-saved-carts"] as const,
  company: (companyId: string) => [...companySavedCartKeys.all, companyId] as const,
  list: (companyId: string, query: { limit: number; offset: number }) =>
    [...companySavedCartKeys.company(companyId), query] as const,
  detail: (companyId: string, savedCartId: string) =>
    [...companySavedCartKeys.company(companyId), "detail", savedCartId] as const,
}

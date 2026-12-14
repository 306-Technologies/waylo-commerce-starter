export const customerProductListKeys = {
  all: ["customer-product-lists"] as const,
  customer: (customerId: string) => [...customerProductListKeys.all, customerId] as const,
  list: (customerId: string, query: { limit: number; offset: number }) =>
    [...customerProductListKeys.customer(customerId), query] as const,
}

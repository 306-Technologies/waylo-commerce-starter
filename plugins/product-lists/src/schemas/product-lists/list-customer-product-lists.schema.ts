import type { z } from "@medusajs/framework/zod"
import { createFindParams } from "@medusajs/medusa/api/utils/validators"

export const ListCustomerProductListsQuerySchema = createFindParams({ limit: 20 }).omit({
  fields: true,
  with_deleted: true,
})

export type ListCustomerProductListsQuery = z.infer<typeof ListCustomerProductListsQuerySchema>

import type { z } from "@medusajs/framework/zod"
import { createFindParams } from "@medusajs/medusa/api/utils/validators"

export const ListCompanySavedCartsQuerySchema = createFindParams({ limit: 20 }).omit({
  fields: true,
  with_deleted: true,
})

export type ListCompanySavedCartsQuery = z.infer<typeof ListCompanySavedCartsQuerySchema>

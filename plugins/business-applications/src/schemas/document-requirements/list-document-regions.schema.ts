import { createFindParams } from "@medusajs/medusa/api/utils/validators"
import { z } from "@medusajs/framework/zod"

export const AdminListDocumentRegionsQuerySchema = createFindParams({ limit: 50 }).extend({
  parent_id: z.string().min(1).max(100).optional(),
})

export type AdminListDocumentRegionsQuery = z.infer<typeof AdminListDocumentRegionsQuerySchema>

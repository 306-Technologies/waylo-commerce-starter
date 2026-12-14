import { z } from "@medusajs/framework/zod"

export const StoreListDocumentRequirementsQuerySchema = z.object({
  country_code: z.string().length(2),
  province_code: z.string().min(1).max(10).optional(),
})

export type StoreListDocumentRequirementsQuery = z.infer<typeof StoreListDocumentRequirementsQuerySchema>

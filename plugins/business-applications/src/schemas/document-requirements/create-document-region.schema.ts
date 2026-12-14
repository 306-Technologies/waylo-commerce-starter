import { z } from "@medusajs/framework/zod"
import type { AdminApiComponents } from "@waylo-commerce/types"

export const AdminCreateDocumentRegionSchema = z.strictObject({
  country_code: z.string().length(2),
  province_code: z.string().min(1).max(10).optional(),
}) satisfies z.ZodType<AdminApiComponents["schemas"]["AdminCreateDocumentRegion"]>

export type AdminCreateDocumentRegion = z.infer<typeof AdminCreateDocumentRegionSchema>

import { z } from "@medusajs/framework/zod"

export const DEFAULT_EXPORT_LIMIT = 100
export const MAX_EXPORT_LIMIT = 500

export const ExportEntitySchema = z.enum([
  "products",
  "product-categories",
  "price-lists",
  "customer-groups",
  "customers",
  "inventory-levels",
  "companies",
  "orders",
  "quotes",
])

export const ExportQuerySchema = z.strictObject({
  updated_after: z.iso
    .datetime({ offset: true })
    .transform((value) => new Date(value))
    .optional(),
  cursor: z.string().min(1).max(512).optional(),
  limit: z.coerce.number().int().min(1).max(MAX_EXPORT_LIMIT).default(DEFAULT_EXPORT_LIMIT),
})

export type ExportEntity = z.infer<typeof ExportEntitySchema>
export type ExportQuery = z.infer<typeof ExportQuerySchema>

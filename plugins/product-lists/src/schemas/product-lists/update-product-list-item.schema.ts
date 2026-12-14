import { z } from "@medusajs/framework/zod"

export const UpdateProductListItemSchema = z.strictObject({
  quantity: z.number().int().min(1).optional(),
  note: z.string().trim().max(500).nullable().optional(),
})

export type UpdateProductListItem = z.infer<typeof UpdateProductListItemSchema>

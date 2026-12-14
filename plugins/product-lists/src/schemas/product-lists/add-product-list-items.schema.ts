import { z } from "@medusajs/framework/zod"

export const AddProductListItemsSchema = z.strictObject({
  items: z
    .array(
      z.strictObject({
        variant_id: z.string().min(1),
        quantity: z.number().int().min(1).default(1),
        note: z.string().trim().max(500).nullable().optional(),
      })
    )
    .min(1)
    .max(200),
})

export type AddProductListItems = z.infer<typeof AddProductListItemsSchema>

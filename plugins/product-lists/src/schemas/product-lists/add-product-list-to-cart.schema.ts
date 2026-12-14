import { z } from "@medusajs/framework/zod"

export const AddProductListToCartSchema = z.strictObject({
  cart_id: z.string().min(1),
  item_ids: z.array(z.string().min(1)).min(1).max(500).optional(),
})

export type AddProductListToCart = z.infer<typeof AddProductListToCartSchema>

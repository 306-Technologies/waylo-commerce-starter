import { z } from "@medusajs/framework/zod"

export const UpdateProductListSchema = z.strictObject({
  name: z.string().trim().min(1).max(120).optional(),
  shared: z.boolean().optional(),
})

export type UpdateProductList = z.infer<typeof UpdateProductListSchema>

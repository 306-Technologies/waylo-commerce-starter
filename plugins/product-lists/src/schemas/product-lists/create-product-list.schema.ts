import { z } from "@medusajs/framework/zod"

export const CreateProductListSchema = z.strictObject({
  name: z.string().trim().min(1).max(120),
})

export type CreateProductList = z.infer<typeof CreateProductListSchema>

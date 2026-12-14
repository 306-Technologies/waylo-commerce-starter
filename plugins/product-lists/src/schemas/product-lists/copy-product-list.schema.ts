import { z } from "@medusajs/framework/zod"

export const CopyProductListSchema = z.strictObject({
  name: z.string().trim().min(1).max(120).optional(),
})

export type CopyProductList = z.infer<typeof CopyProductListSchema>

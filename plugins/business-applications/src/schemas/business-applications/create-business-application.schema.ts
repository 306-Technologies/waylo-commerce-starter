import { z } from "@medusajs/framework/zod"
import type { StoreApiComponents } from "@waylo-commerce/types"
import { BusinessApplicationFieldsSchema } from "./application-fields.schema"

export const StoreCreateBusinessApplicationSchema = z.strictObject({
  country_code: z.string().length(2),
  province_code: z.string().min(1).max(10).optional(),
}) satisfies z.ZodType<StoreApiComponents["schemas"]["StoreCreateBusinessApplication"]>

export type StoreCreateBusinessApplication = z.infer<typeof StoreCreateBusinessApplicationSchema>

export const StoreUpdateBusinessApplicationSchema = z.strictObject({
  country_code: z.string().length(2).optional(),
  province_code: z.string().max(10).nullable().optional(),
  fields: BusinessApplicationFieldsSchema.optional(),
}) satisfies z.ZodType<StoreApiComponents["schemas"]["StoreUpdateBusinessApplication"]>

export type StoreUpdateBusinessApplication = z.infer<typeof StoreUpdateBusinessApplicationSchema>

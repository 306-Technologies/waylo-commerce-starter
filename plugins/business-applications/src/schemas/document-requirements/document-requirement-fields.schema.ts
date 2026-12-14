import { z } from "@medusajs/framework/zod"
import type { AdminApiComponents } from "@waylo-commerce/types"

export const AdminDocumentRequirementFieldsSchema = z.strictObject({
  code: z.string().min(1).max(60).regex(/^[a-z0-9_]+$/, "Use lower case letters, digits and underscores"),
  name: z.string().trim().min(1).max(120),
  needs_back: z.boolean(),
  is_required: z.boolean(),
}) satisfies z.ZodType<AdminApiComponents["schemas"]["AdminDocumentRequirementFields"]>

export type AdminDocumentRequirementFields = z.infer<typeof AdminDocumentRequirementFieldsSchema>

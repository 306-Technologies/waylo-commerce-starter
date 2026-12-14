import { createFindParams } from "@medusajs/medusa/api/utils/validators"
import { z } from "@medusajs/framework/zod"
import type { AdminApiComponents } from "@waylo-commerce/types"

const STATUSES = ["draft", "submitted", "approved", "rejected"] as const

export const AdminListBusinessApplicationsQuerySchema = createFindParams({ limit: 20 }).extend({
  status: z.preprocess((value) => (typeof value === "string" ? [value] : value), z.array(z.enum(STATUSES))).optional(),
})

export type AdminListBusinessApplicationsQuery = z.infer<typeof AdminListBusinessApplicationsQuerySchema>

export const AdminRejectBusinessApplicationSchema = z.strictObject({
  reason: z.string().trim().min(1).max(1000),
}) satisfies z.ZodType<AdminApiComponents["schemas"]["AdminRejectBusinessApplication"]>

export type AdminRejectBusinessApplication = z.infer<typeof AdminRejectBusinessApplicationSchema>

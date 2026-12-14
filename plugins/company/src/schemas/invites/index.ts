import { z } from "@medusajs/framework/zod"
import type { StoreApiComponents } from "@waylo-commerce/types"
import { CompanyRoleSchema } from "../employees/role.schema"

type Schemas = StoreApiComponents["schemas"]

export const CompanyInviteStatusSchema = z.enum(["pending", "accepted", "revoked", "expired"])

export const CreateCompanyInviteSchema = z.strictObject({
  email: z.string().trim().email().max(320),
  role: CompanyRoleSchema.optional(),
}) satisfies z.ZodType<Schemas["CreateCompanyInvite"]>

export const CompanyInviteTokenSchema = z.strictObject({
  token: z.string().min(1).max(200),
}) satisfies z.ZodType<Schemas["CompanyInviteToken"]>

export const ListCompanyInvitesQuerySchema = z.object({
  status: z
    .union([CompanyInviteStatusSchema, z.array(CompanyInviteStatusSchema)])
    .transform((value) => (Array.isArray(value) ? value : [value]))
    .optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
})

export type CreateCompanyInvite = z.infer<typeof CreateCompanyInviteSchema>
export type CompanyInviteToken = z.infer<typeof CompanyInviteTokenSchema>
export type ListCompanyInvitesQuery = z.infer<typeof ListCompanyInvitesQuerySchema>

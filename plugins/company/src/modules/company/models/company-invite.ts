import { model } from "@medusajs/framework/utils"
import type { CompanyRole } from "@waylo-commerce/types"

const ROLES: CompanyRole[] = ["owner", "admin", "buyer", "viewer"]

// Only the token's SHA-256 is stored; the token itself is only in the emailed link. `email` is lower case.
const CompanyInvite = model
  .define("company_invite", {
    id: model.id({ prefix: "cinv" }).primaryKey(),
    company_id: model.text(),
    email: model.text(),
    role: model.enum(ROLES),
    token_hash: model.text(),
    expires_at: model.dateTime(),
    accepted_at: model.dateTime().nullable(),
    revoked_at: model.dateTime().nullable(),
  })
  .indexes([
    { name: "IDX_company_invite_token_hash_unique", on: ["token_hash"], unique: true, where: "deleted_at IS NULL" },
    {
      name: "IDX_company_invite_open_per_email",
      on: ["company_id", "email"],
      unique: true,
      where: "accepted_at IS NULL AND revoked_at IS NULL AND deleted_at IS NULL",
    },
  ])

export default CompanyInvite

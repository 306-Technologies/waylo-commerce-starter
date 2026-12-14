import { model } from "@medusajs/framework/utils"
import ApplicationDocument from "./application-document"

const BusinessApplication = model
  .define("business_application", {
    id: model.id({ prefix: "bizapp" }).primaryKey(),
    customer_id: model.text(),
    auth_identity_id: model.text(),
    email: model.text(),
    status: model.enum(["draft", "submitted", "approved", "rejected"]).default("draft"),
    country_code: model.text(),
    province_code: model.text().nullable(),
    fields: model.json().default({}),
    signer_name: model.text().nullable(),
    signature_file_id: model.text().nullable(),
    signed_at: model.dateTime().nullable(),
    signed_ip: model.text().nullable(),
    submitted_at: model.dateTime().nullable(),
    reviewed_at: model.dateTime().nullable(),
    reviewed_by: model.text().nullable(),
    rejection_reason: model.text().nullable(),
    company_id: model.text().nullable(),
    documents: model.hasMany(() => ApplicationDocument, { mappedBy: "application" }),
  })
  .cascades({ delete: ["documents"] })
  .indexes([
    { on: ["customer_id"], where: "deleted_at IS NULL" },
    { on: ["status"], where: "deleted_at IS NULL" },
  ])

export default BusinessApplication

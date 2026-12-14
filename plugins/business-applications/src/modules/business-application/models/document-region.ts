import { model } from "@medusajs/framework/utils"
import DocumentRequirement from "./document-requirement"

const DocumentRegion = model
  .define("document_region", {
    id: model.id({ prefix: "docreg" }).primaryKey(),
    country_code: model.text(),
    province_code: model.text().nullable(),
    parent_id: model.text().nullable(),
    requirements: model.hasMany(() => DocumentRequirement, { mappedBy: "document_region" }),
  })
  .cascades({ delete: ["requirements"] })
  .indexes([
    { on: ["country_code", "province_code"], unique: true, where: "deleted_at IS NULL" },
    { on: ["parent_id"], where: "deleted_at IS NULL" },
  ])

export default DocumentRegion

import { model } from "@medusajs/framework/utils"
import DocumentRegion from "./document-region"

const DocumentRequirement = model
  .define("document_requirement", {
    id: model.id({ prefix: "docreq" }).primaryKey(),
    code: model.text(),
    name: model.text(),
    needs_back: model.boolean().default(false),
    is_required: model.boolean().default(true),
    document_region: model.belongsTo(() => DocumentRegion, { mappedBy: "requirements" }),
  })
  .indexes([{ on: ["document_region_id", "code"], unique: true, where: "deleted_at IS NULL" }])

export default DocumentRequirement

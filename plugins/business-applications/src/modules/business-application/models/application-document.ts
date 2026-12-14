import { model } from "@medusajs/framework/utils"
import BusinessApplication from "./business-application"

const ApplicationDocument = model
  .define("application_document", {
    id: model.id({ prefix: "appdoc" }).primaryKey(),
    requirement_code: model.text(),
    requirement_name: model.text(),
    side: model.enum(["front", "back"]),
    file_id: model.text(),
    file_name: model.text(),
    mime_type: model.text(),
    size: model.number(),
    parsed_fields: model.json().nullable(),
    application: model.belongsTo(() => BusinessApplication, { mappedBy: "documents" }),
  })
  .indexes([
    {
      on: ["application_id", "requirement_code", "side"],
      unique: true,
      where: "deleted_at IS NULL",
    },
  ])

export default ApplicationDocument

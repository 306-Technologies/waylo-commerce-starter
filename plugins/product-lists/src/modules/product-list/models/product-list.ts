import { model } from "@medusajs/framework/utils"
import ProductListItem from "./product-list-item"

const ProductList = model
  .define("product_list", {
    id: model.id({ prefix: "plist" }).primaryKey(),
    customer_id: model.text(),
    company_id: model.text().nullable(),
    name: model.text(),
    shared: model.boolean().default(false),
    items: model.hasMany(() => ProductListItem, { mappedBy: "list" }),
  })
  .cascades({ delete: ["items"] })
  .indexes([
    { on: ["customer_id"], where: "deleted_at IS NULL" },
    { on: ["company_id", "shared"], where: "deleted_at IS NULL" },
  ])

export default ProductList

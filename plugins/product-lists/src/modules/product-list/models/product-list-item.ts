import { model } from "@medusajs/framework/utils"
import ProductList from "./product-list"

const ProductListItem = model
  .define("product_list_item", {
    id: model.id({ prefix: "plitem" }).primaryKey(),
    list: model.belongsTo(() => ProductList, { mappedBy: "items" }),
    variant_id: model.text(),
    product_id: model.text(),
    quantity: model.number().default(1),
    note: model.text().nullable(),
  })
  .indexes([{ on: ["list_id", "variant_id"], unique: true, where: "deleted_at IS NULL" }])

export default ProductListItem

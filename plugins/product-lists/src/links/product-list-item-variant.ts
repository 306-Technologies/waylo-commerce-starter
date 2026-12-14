import { defineLink } from "@medusajs/framework/utils"
import ProductModule from "@medusajs/medusa/product"
import ProductListModule from "../modules/product-list"

// Read-only: stored as product_list_item.variant_id. Lets query.graph read the variant and its product from a list
// item; a deleted variant reads as null.
export default defineLink(
  {
    linkable: ProductListModule.linkable.productListItem,
    field: "variant_id",
  },
  ProductModule.linkable.productVariant,
  { readOnly: true }
)

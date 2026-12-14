import { Badge } from "@medusajs/ui"
import type { AdminProductList } from "../api"

export const ProductListVisibilityBadge = ({ productList }: { productList: Pick<AdminProductList, "shared"> }) => (
  <Badge size="2xsmall" color={productList.shared ? "blue" : "grey"}>
    {productList.shared ? "Shared" : "Private"}
  </Badge>
)

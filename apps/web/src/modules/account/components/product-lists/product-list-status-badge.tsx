import { StatusBadge } from "@waylo-commerce/ui/components/badge"

import type { ProductList } from "@/types/product-list"

/** Who can see the list: only its owner, the owner's company, or a colleague's list shared with you. */
const ProductListStatusBadge = ({ productList }: { productList: Pick<ProductList, "is_owner" | "shared"> }) => {
  if (!productList.is_owner) {
    return <StatusBadge color="blue">Shared with you</StatusBadge>
  }
  return productList.shared ? (
    <StatusBadge color="green">Shared</StatusBadge>
  ) : (
    <StatusBadge color="grey">Private</StatusBadge>
  )
}

export default ProductListStatusBadge

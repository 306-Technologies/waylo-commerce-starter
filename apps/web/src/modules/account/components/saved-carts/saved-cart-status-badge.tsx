import { StatusBadge } from "@waylo-commerce/ui/components/badge"

import type { SavedCart } from "@/types/saved-cart"

/** Who can see the cart: only its owner, the owner's company, or a colleague's cart shared with you. */
const SavedCartStatusBadge = ({ savedCart }: { savedCart: Pick<SavedCart, "is_owner" | "shared"> }) => {
  if (!savedCart.is_owner) {
    return <StatusBadge color="blue">Shared with you</StatusBadge>
  }
  return savedCart.shared ? (
    <StatusBadge color="green">Shared</StatusBadge>
  ) : (
    <StatusBadge color="grey">Private</StatusBadge>
  )
}

export default SavedCartStatusBadge

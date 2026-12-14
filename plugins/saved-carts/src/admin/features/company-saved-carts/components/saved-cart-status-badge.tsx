import { Badge } from "@medusajs/ui"
import type { AdminSavedCart } from "../api"

/** Shared, Private, or Checked out once the buyer placed the order. */
export const SavedCartStatusBadge = ({
  savedCart,
  size = "2xsmall",
}: {
  savedCart: Pick<AdminSavedCart, "shared" | "checked_out_at">
  size?: "2xsmall" | "xsmall"
}) => {
  if (savedCart.checked_out_at) {
    return (
      <Badge size={size} color="grey">
        Checked out
      </Badge>
    )
  }
  return (
    <Badge size={size} color={savedCart.shared ? "blue" : "grey"}>
      {savedCart.shared ? "Shared" : "Private"}
    </Badge>
  )
}

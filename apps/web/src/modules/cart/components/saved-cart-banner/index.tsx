import { toast } from "@waylo-commerce/ui/components/toaster"
import { BookmarkIcon } from "lucide-react"
import { useState } from "react"

import { closeSavedCart } from "@/lib/data/saved-carts"
import { SECONDARY_BUTTON } from "@/modules/account/components/account-card"
import LocalizedClientLink from "@/modules/common/components/localized-client-link"
import type { SavedCart } from "@/types/saved-cart"

/**
 * Shown on the cart page while one of the buyer's saved carts is their current cart: every change goes to the saved
 * cart. Closing it leaves the saved cart as it is and brings back the cart the buyer had before.
 */
const SavedCartBanner = ({ savedCart }: { savedCart: SavedCart }) => {
  const [isClosing, setIsClosing] = useState(false)

  const close = async () => {
    setIsClosing(true)
    try {
      await closeSavedCart()
      toast.success(`Closed "${savedCart.name}". It stays in your saved carts.`)
    } catch {
      toast.error("Couldn't close the saved cart. Try again.")
      setIsClosing(false)
    }
  }

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-card px-6 py-4 text-card-foreground small:px-8"
      data-testid="saved-cart-banner"
    >
      <p className="flex min-w-0 items-start gap-3 text-ui">
        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
          <BookmarkIcon aria-hidden size={15} />
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="font-semibold">
            You’re editing your saved cart “{savedCart.name}”
          </span>
          <span className="text-muted-foreground">
            Changes here, including Clear, are saved to it. Close it to go back to the cart you had before.
          </span>
        </span>
      </p>
      <div className="flex gap-2">
        <LocalizedClientLink href={`/account/saved-carts/${savedCart.id}`} className={SECONDARY_BUTTON}>
          View saved cart
        </LocalizedClientLink>
        <button
          type="button"
          onClick={() => void close()}
          disabled={isClosing}
          className={SECONDARY_BUTTON}
          data-testid="close-saved-cart"
        >
          {isClosing ? "Closing…" : "Close saved cart"}
        </button>
      </div>
    </div>
  )
}

export default SavedCartBanner

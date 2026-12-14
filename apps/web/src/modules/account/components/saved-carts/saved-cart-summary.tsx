import { BookmarkIcon } from "lucide-react"
import type { ReactNode } from "react"

import { convertToLocale } from "@/lib/util/money"
import type { SavedCartDetail } from "@/types/saved-cart"

import { ownerName, useIsOpenInCart } from "./header"
import { SavedCartSharing } from "./saved-cart-actions"

const Row = ({ label, children }: { label: ReactNode; children: ReactNode }) => (
  <div className="flex items-center justify-between gap-4 text-ui">
    <span className="text-muted-foreground">{label}</span>
    <span className="font-medium">{children}</span>
  </div>
)

/** Subtotal, who saved it and who can see it, as the order page's summary card. */
const SavedCartSummary = ({
  savedCart,
  inCompany,
}: {
  savedCart: SavedCartDetail
  inCompany: boolean
}) => {
  const isOpen = useIsOpenInCart(savedCart)
  const subtotal = savedCart.items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0)

  return (
    <section className="flex flex-col gap-3 rounded-3xl bg-card p-5 text-card-foreground">
      <h2 className="text-lg font-semibold">Cart summary</h2>
      <Row label={`Subtotal · ${savedCart.item_count} ${savedCart.item_count === 1 ? "unit" : "units"}`}>
        {convertToLocale({ amount: subtotal, currency_code: savedCart.currency_code })}
      </Row>
      <p className="text-xs text-muted-foreground">
        Shipping and taxes are added at checkout. Prices are the cart’s current prices and may change when it’s
        checked out.
      </p>
      <hr className="border-border" />
      <div className="flex flex-col gap-2 rounded-xl bg-muted px-3.5 py-3">
        <Row label="Saved by">{savedCart.is_owner ? "You" : ownerName(savedCart)}</Row>
        <Row label="Visible to">
          <SavedCartSharing savedCart={savedCart} inCompany={inCompany} />
        </Row>
      </div>
      {isOpen && (
        <p className="flex items-center gap-2 text-xs text-muted-foreground" data-testid="saved-cart-open-note">
          <BookmarkIcon aria-hidden size={14} className="shrink-0 text-accent-foreground" />
          Open in your cart. Changes you make there are saved here.
        </p>
      )}
    </section>
  )
}

export default SavedCartSummary

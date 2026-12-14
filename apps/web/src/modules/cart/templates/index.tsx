import { useCart } from "@/lib/context/cart-context"
import { useSpending } from "@/lib/hooks/use-spending"
import { getCartApprovalStatus } from "@/lib/util/get-cart-approval-status"
import ApprovalStatusBanner from "@/modules/cart/components/approval-status-banner"
import EmptyCartMessage from "@/modules/cart/components/empty-cart-message"
import SaveCartButton from "@/modules/cart/components/save-cart-button"
import ScheduleOrderButton from "@/modules/cart/components/schedule-order-button"
import SavedCartBanner from "@/modules/cart/components/saved-cart-banner"
import AiSlot from "@/modules/ai-slots/ai-slot"
import { FEATURES } from "@/lib/features"
import ItemsTemplate from "@/modules/cart/templates/items"
import Summary from "@/modules/cart/templates/summary"
import { StoreCompanyCredit } from "@/types"
import { B2BCustomer } from "@/types/global"
import type { SavedCart } from "@/types/saved-cart"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@waylo-commerce/ui/components/alert-dialog"
import { Trash2Icon } from "lucide-react"

const FOCUS = "outline-none focus-visible:shadow-focus"
const HEADER_BUTTON = `inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS}`

/** Clear. While a saved cart is open it asks first, because clearing empties the saved cart too. */
const ClearCartButton = ({
  activeSavedCart,
  disabled,
  onClear,
}: {
  activeSavedCart: SavedCart | null
  disabled: boolean
  onClear: () => void
}) => {
  const button = (
    <button
      type="button"
      onClick={activeSavedCart ? undefined : onClear}
      disabled={disabled}
      className={HEADER_BUTTON}
      data-testid="clear-cart-button"
    >
      <Trash2Icon aria-hidden size={15} />
      Clear
    </button>
  )

  if (!activeSavedCart) {
    return button
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{button}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Clear your saved cart?</AlertDialogTitle>
          <AlertDialogDescription>
            This removes every item from <strong>{activeSavedCart.name}</strong>
            {activeSavedCart.shared ? ", including for colleagues you shared it with" : ""}. To leave it as it is,
            close the saved cart instead.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="danger" onClick={onClear}>
            Clear saved cart
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/** The cart page (Figma "Cart page · Workshop"): title bar, product groups, order summary. */
const CartTemplate = ({
  customer,
  credit,
  activeSavedCart,
}: {
  customer: B2BCustomer | null
  credit: StoreCompanyCredit | null
  /** The buyer's saved cart that is open as the current cart. */
  activeSavedCart: SavedCart | null
}) => {
  const { cart, handleEmptyCart } = useCart()

  const { spending, spendLimitExceeded } = useSpending(cart, customer)

  if (!cart?.items?.length) {
    return (
      <div
        className="content-container py-6 small:py-12"
        data-testid="cart-container"
      >
        {activeSavedCart && <SavedCartBanner savedCart={activeSavedCart} />}
        <EmptyCartMessage />
      </div>
    )
  }

  const { isPendingApproval } = getCartApprovalStatus(cart)

  return (
    <div
      className="content-container flex flex-col gap-4 pb-4 small:pb-8"
      data-testid="cart-container"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-3xl bg-card px-6 py-6 text-card-foreground small:px-8 small:py-7">
        <h1 className="heading-section">Your cart</h1>
        <div className="flex flex-wrap gap-2">
          {/* An open saved cart is already saved: its changes go straight to it. */}
          {FEATURES.savedCarts && customer && !activeSavedCart && <SaveCartButton disabled={isPendingApproval} />}
          {FEATURES.scheduledOrders && customer && <ScheduleOrderButton disabled={isPendingApproval} />}
          <ClearCartButton
            activeSavedCart={activeSavedCart}
            disabled={isPendingApproval}
            onClear={() => void handleEmptyCart()}
          />
        </div>
      </div>

      {activeSavedCart && <SavedCartBanner savedCart={activeSavedCart} />}

      <div className="grid grid-cols-1 items-start gap-4 small:grid-cols-cart">
        <div className="flex min-w-0 flex-col gap-4">
          {cart.b2b_status && <ApprovalStatusBanner cart={cart} />}
          <ItemsTemplate cart={cart} />
        </div>
        <div className="small:sticky small:top-4">
          <Summary
            customer={customer}
            spending={spending}
            spendLimitExceeded={spendLimitExceeded}
            credit={credit}
          />
        </div>
      </div>
      <AiSlot
        slot={{
          placement: "cart",
          cart_id: cart.id,
          variant_ids: (cart.items ?? []).flatMap((item) => (item.variant_id ? [item.variant_id] : [])),
        }}
      />
    </div>
  )
}

export default CartTemplate

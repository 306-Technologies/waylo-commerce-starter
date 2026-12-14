import { getRouteApi, useMatch, useNavigate, useParams } from "@tanstack/react-router"
import { formatDateAndTime } from "@waylo-commerce/utils"
import type { FC } from "react"

import { PRIMARY_BUTTON } from "@/modules/account/components/account-card"
import LocalizedClientLink from "@/modules/common/components/localized-client-link"
import type { SavedCart } from "@/types/saved-cart"

import { CopySavedCartButton, DeleteSavedCartButton, OpenSavedCartButton } from "./saved-cart-actions"
import SavedCartStatusBadge from "./saved-cart-status-badge"

const mainRoute = getRouteApi("/$countryCode/_main")

// The account layout renders these before the page's loader data may be ready (SSR, pending
// navigation), so read it without throwing and render nothing until it arrives.
const useSavedCartDetail = () =>
  useMatch({
    from: "/$countryCode/_main/account/_dashboard/saved-carts/$id",
    shouldThrow: false,
  })?.loaderData

// Typed as FC: the route names these in its staticData, so inferring them from its loader
// data would be circular.

export const ownerName = (savedCart: SavedCart) =>
  [savedCart.owner.first_name, savedCart.owner.last_name].filter(Boolean).join(" ") || "A colleague"

/** Whether this saved cart is open as the buyer's current cart. */
export const useIsOpenInCart = (savedCart: Pick<SavedCart, "cart_id"> | undefined) => {
  const { cart } = mainRoute.useLoaderData()
  return Boolean(savedCart && cart?.id === savedCart.cart_id)
}

export const SavedCartTitle: FC = () => {
  const detail = useSavedCartDetail()
  return <>{detail?.savedCart.name ?? "Saved cart"}</>
}

export const SavedCartBadge: FC = () => {
  const detail = useSavedCartDetail()
  return detail ? <SavedCartStatusBadge savedCart={detail.savedCart} /> : null
}

/** "Saved by you · updated Dec 9, 2026 at 1:11 pm". */
export const SavedCartSubtitle: FC = () => {
  const detail = useSavedCartDetail()
  if (!detail) return null
  const { savedCart } = detail
  return (
    <>
      {savedCart.is_owner ? "Saved by you" : `Shared by ${ownerName(savedCart)}`} · updated{" "}
      {formatDateAndTime(savedCart.updated_at)}
    </>
  )
}

/**
 * Viewing never changes the buyer's cart. "Add items to my cart" copies the items; only the owner's "Open in cart"
 * makes the saved cart the current cart, after asking. Once it is open, the header links to the cart instead. The
 * owner's Delete sits first, apart from the cart actions. A colleague without `shop` (a Viewer) only views.
 */
export const SavedCartActionsHeader: FC = () => {
  const detail = useSavedCartDetail()
  const isOpen = useIsOpenInCart(detail?.savedCart)
  const { countryCode = "" } = useParams({ strict: false })
  const navigate = useNavigate()
  if (!detail) return null
  const { savedCart, canCopy } = detail

  return (
    <div className="flex flex-wrap items-center gap-2">
      {savedCart.is_owner && (
        <DeleteSavedCartButton
          savedCart={savedCart}
          onDeleted={() => void navigate({ href: `/${countryCode}/account/saved-carts` })}
        />
      )}
      {isOpen ? (
        <LocalizedClientLink href="/cart" className={PRIMARY_BUTTON} data-testid="saved-cart-go-to-cart">
          Go to cart
        </LocalizedClientLink>
      ) : (
        <>
          {canCopy && <CopySavedCartButton savedCart={savedCart} primary={!savedCart.is_owner} />}
          {savedCart.is_owner && <OpenSavedCartButton savedCart={savedCart} />}
        </>
      )}
    </div>
  )
}

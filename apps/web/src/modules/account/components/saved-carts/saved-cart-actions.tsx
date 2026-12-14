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
import { Switch } from "@waylo-commerce/ui/components/switch"
import { toast } from "@waylo-commerce/ui/components/toaster"
import { cn } from "@waylo-commerce/ui/lib/utils"
import { ShoppingCartIcon, Trash2Icon } from "lucide-react"
import { useState } from "react"

import { copySavedCart, deleteSavedCart, openSavedCart, updateSavedCart } from "@/lib/data/saved-carts"
import { PRIMARY_BUTTON, SECONDARY_BUTTON, SMALL_BUTTON } from "@/modules/account/components/account-card"
import LocalizedClientLink from "@/modules/common/components/localized-client-link"
import type { SavedCart } from "@/types/saved-cart"
import { useNavigate, useParams } from "@tanstack/react-router"

/** Shares an owner's cart with their company, or says who can see it. */
export const SavedCartSharing = ({ savedCart, inCompany }: { savedCart: SavedCart; inCompany: boolean }) => {
  const [busy, setBusy] = useState(false)

  if (!savedCart.is_owner) {
    return <span className="text-muted-foreground">Shared with you</span>
  }
  if (!inCompany) {
    return <span className="text-muted-foreground">Only you</span>
  }

  const share = async (shared: boolean) => {
    setBusy(true)
    try {
      await updateSavedCart({ id: savedCart.id, shared })
    } catch {
      toast.error("Couldn't change sharing. Sharing needs permission to buy for your company.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <label className="flex w-fit cursor-pointer items-center gap-2.5 text-ui">
      <Switch
        checked={savedCart.shared}
        disabled={busy}
        onCheckedChange={(checked) => void share(checked)}
        aria-label={`Share ${savedCart.name} with my company`}
        data-testid="saved-cart-share"
      />
      <span className={savedCart.shared ? "font-medium" : "text-muted-foreground"}>
        {savedCart.shared ? "Company" : "Only you"}
      </span>
    </label>
  )
}

/** Adds a copy of the cart's items to the buyer's current cart. Nothing else changes. */
export const CopySavedCartButton = ({ savedCart, primary = false }: { savedCart: SavedCart; primary?: boolean }) => {
  const { countryCode = "" } = useParams({ strict: false })
  const [busy, setBusy] = useState(false)

  const copy = async () => {
    setBusy(true)
    try {
      const added = await copySavedCart({ id: savedCart.id, countryCode })
      toast.success(`Added ${added} item${added === 1 ? "" : "s"} to your cart.`)
    } catch {
      toast.error("Couldn't add these items to your cart.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      onClick={() => void copy()}
      disabled={busy}
      className={primary ? PRIMARY_BUTTON : SECONDARY_BUTTON}
      data-testid="saved-cart-copy"
    >
      <ShoppingCartIcon aria-hidden size={14} />
      {busy ? "Adding…" : "Add items to my cart"}
    </button>
  )
}

/**
 * Makes the saved cart the buyer's current cart, to edit or check it out. Asks first: from then on every change in
 * the cart, including Clear, changes the saved cart. The buyer's current cart is set aside until they close it.
 */
export const OpenSavedCartButton = ({ savedCart }: { savedCart: SavedCart }) => {
  const { countryCode = "" } = useParams({ strict: false })
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)

  const open = async () => {
    setBusy(true)
    try {
      await openSavedCart(savedCart.id)
      await navigate({ href: `/${countryCode}/cart` })
    } catch {
      toast.error("Couldn't open this cart.")
      setBusy(false)
    }
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button type="button" disabled={busy} className={PRIMARY_BUTTON} data-testid="saved-cart-open">
          {busy ? "Opening…" : "Open in cart"}
        </button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Open “{savedCart.name}” in your cart?</AlertDialogTitle>
          <AlertDialogDescription>
            It becomes your cart, so you can change it or check it out. Changes you make there, including Clear, are
            saved to it. The cart you have now is set aside and comes back when you close the saved cart.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={() => void open()}>
            Open in cart
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/** Deletes the owner's saved cart after asking. The icon form sits in list rows. */
export const DeleteSavedCartButton = ({
  savedCart,
  onDeleted,
  icon = false,
}: {
  savedCart: SavedCart
  onDeleted?: () => void
  icon?: boolean
}) => {
  const [busy, setBusy] = useState(false)

  const remove = async () => {
    setBusy(true)
    try {
      await deleteSavedCart(savedCart.id)
      toast.success(`Deleted "${savedCart.name}".`)
      onDeleted?.()
    } catch {
      toast.error("Couldn't delete this cart.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        {icon ? (
          <button
            type="button"
            disabled={busy}
            aria-label={`Delete ${savedCart.name}`}
            className="rounded-lg p-1.5 text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-destructive focus-visible:shadow-focus disabled:pointer-events-none disabled:opacity-50"
            data-testid="saved-cart-delete"
          >
            <Trash2Icon aria-hidden size={15} />
          </button>
        ) : (
          <button
            type="button"
            disabled={busy}
            className={cn(SECONDARY_BUTTON, "text-destructive")}
            data-testid="saved-cart-delete"
          >
            <Trash2Icon aria-hidden size={14} />
            Delete
          </button>
        )}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete saved cart</AlertDialogTitle>
          <AlertDialogDescription>
            Delete <strong>{savedCart.name}</strong>? Its items are removed with it
            {savedCart.shared ? ", and colleagues can no longer see it" : ""}.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="danger" onClick={() => void remove()}>
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/** A list row's actions: View, which only shows the cart, and Delete for the owner. */
const SavedCartActions = ({ savedCart }: { savedCart: SavedCart }) => (
  <span className="flex items-center justify-end gap-1.5">
    <LocalizedClientLink
      href={`/account/saved-carts/${savedCart.id}`}
      className={SMALL_BUTTON}
      data-testid="saved-cart-view"
    >
      View
    </LocalizedClientLink>
    {savedCart.is_owner && <DeleteSavedCartButton savedCart={savedCart} icon />}
  </span>
)

export default SavedCartActions

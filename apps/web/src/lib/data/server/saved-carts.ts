import "@tanstack/react-start/server-only"

import { sdk } from "@/lib/config"
import { getOrSetCart } from "@/lib/data/server/cart"
import {
  getAuthHeaders,
  getCartId,
  getPreviousCartId,
  removeCartId,
  removePreviousCartId,
  setCartId,
  setPreviousCartId,
} from "@/lib/data/server/cookies"
import medusaError from "@/lib/util/medusa-error"
import type { SavedCart, SavedCartDetail } from "@/types/saved-cart"

const path = (id: string) => `/store/saved-carts/${encodeURIComponent(id)}`

export async function listSavedCarts(): Promise<SavedCart[]> {
  const { saved_carts } = await sdk.client.fetch<{ saved_carts: SavedCart[] }>("/store/saved-carts", {
    method: "GET",
    headers: await getAuthHeaders(),
  })
  return saved_carts
}

export async function retrieveSavedCart(id: string): Promise<SavedCartDetail | null> {
  return sdk.client
    .fetch<{ saved_cart: SavedCartDetail }>(path(id), { method: "GET", headers: await getAuthHeaders() })
    .then(({ saved_cart }) => saved_cart)
    .catch(() => null)
}

// Saving puts the cart aside, so the buyer starts a new one.
export async function saveCurrentCart(name: string): Promise<SavedCart> {
  const cartId = await getCartId()
  if (!cartId) {
    throw new Error("There is no cart to save")
  }
  const { saved_cart } = await sdk.client
    .fetch<{ saved_cart: SavedCart }>("/store/saved-carts", {
      method: "POST",
      headers: await getAuthHeaders(),
      body: { cart_id: cartId, name },
    })
    .catch(medusaError)
  await removeCartId()
  return saved_cart
}

export async function updateSavedCart({
  id,
  name,
  shared,
}: {
  id: string
  name?: string
  shared?: boolean
}): Promise<SavedCart> {
  const { saved_cart } = await sdk.client
    .fetch<{ saved_cart: SavedCart }>(path(id), {
      method: "POST",
      headers: await getAuthHeaders(),
      body: { name, shared },
    })
    .catch(medusaError)
  return saved_cart
}

export async function deleteSavedCart(id: string): Promise<void> {
  await sdk.client.fetch(path(id), { method: "DELETE", headers: await getAuthHeaders() }).catch(medusaError)
}

// The owner checks out or edits a saved cart by making it the current cart. The cart they had is set aside and
// comes back when they close the saved cart.
export async function openSavedCart(id: string): Promise<void> {
  const savedCart = await retrieveSavedCart(id)
  if (!savedCart?.is_owner) {
    throw new Error("Only the buyer who saved this cart can open it")
  }
  const current = await getCartId()
  if (current && current !== savedCart.cart_id) {
    // Don't replace a set-aside cart with another saved cart: the set-aside one is the buyer's own.
    const active = await retrieveActiveSavedCart()
    if (!active) {
      await setPreviousCartId(current)
    }
  }
  await setCartId(savedCart.cart_id)
}

// Leaves the saved cart as it is and goes back to the cart the buyer had before opening it, or to no cart.
export async function closeSavedCart(): Promise<void> {
  const [current, previous] = await Promise.all([getCartId(), getPreviousCartId()])
  await removePreviousCartId()
  if (previous && previous !== current) {
    await setCartId(previous)
  } else {
    await removeCartId()
  }
}

// The buyer's own saved cart that is open as their current cart, if any.
export async function retrieveActiveSavedCart(): Promise<SavedCart | null> {
  const cartId = await getCartId()
  if (!cartId) {
    return null
  }
  const savedCarts = await listSavedCarts().catch(() => [])
  return savedCarts.find((savedCart) => savedCart.is_owner && savedCart.cart_id === cartId) ?? null
}

export async function copySavedCart({ id, countryCode }: { id: string; countryCode: string }): Promise<number> {
  const cart = await getOrSetCart(countryCode)
  if (!cart) {
    throw new Error("Error retrieving or creating cart")
  }
  const { added } = await sdk.client
    .fetch<{ added: number }>(`${path(id)}/copy`, {
      method: "POST",
      headers: await getAuthHeaders(),
      body: { cart_id: cart.id },
    })
    .catch(medusaError)
  return added
}

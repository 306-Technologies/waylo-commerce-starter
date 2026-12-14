import { CartProvider } from "@/lib/context/cart-context"
import { retrieveCart } from "@/lib/data/cart"
import { retrieveCompanyCredit } from "@/lib/data/companies"
import { retrieveCustomer } from "@/lib/data/customer"
import { retrieveActiveSavedCart } from "@/lib/data/saved-carts"
import { FEATURES } from "@/lib/features"
import CartTemplate from "@/modules/cart/templates"
import SkeletonCartPage from "@/modules/skeletons/templates/skeleton-cart-page"
import { createFileRoute, redirect } from "@tanstack/react-router"

export const Route = createFileRoute("/$countryCode/_main/cart")({
  beforeLoad: ({ params, context }) => {
    if (!context.catalogAccess.canOrder) {
      throw redirect({
        to: "/$countryCode",
        params: { countryCode: params.countryCode },
      })
    }
  },
  loader: async () => {
    const [cart, customer, credit, activeSavedCart] = await Promise.all([
      retrieveCart().catch(() => null),
      retrieveCustomer(),
      // Only for the "Pay by invoice" line; the cart works without it.
      retrieveCompanyCredit().catch(() => null),
      // Whether the current cart is one of the buyer's saved carts.
      FEATURES.savedCarts ? retrieveActiveSavedCart().catch(() => null) : null,
    ])

    return { cart, customer, credit, activeSavedCart }
  },
  head: () => ({
    meta: [
      { title: "Cart" },
      { name: "description", content: "View your cart" },
    ],
  }),
  pendingComponent: SkeletonCartPage,
  component: Cart,
})

function Cart() {
  const { cart, customer, credit, activeSavedCart } = Route.useLoaderData()

  return (
    <CartProvider cart={cart}>
      <CartTemplate customer={customer} credit={credit} activeSavedCart={activeSavedCart} />
    </CartProvider>
  )
}

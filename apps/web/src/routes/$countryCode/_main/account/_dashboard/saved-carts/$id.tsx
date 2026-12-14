import { retrieveCustomer } from "@/lib/data/customer"
import { retrieveSavedCart } from "@/lib/data/saved-carts"
import { FEATURES } from "@/lib/features"
import AccountSpinner from "@/modules/account/components/account-spinner"
import LineItemsCard from "@/modules/account/components/line-items-card"
import {
  SavedCartActionsHeader,
  SavedCartBadge,
  SavedCartSubtitle,
  SavedCartTitle,
} from "@/modules/account/components/saved-carts/header"
import SavedCartSummary from "@/modules/account/components/saved-carts/saved-cart-summary"
import { createFileRoute, notFound } from "@tanstack/react-router"

export const Route = createFileRoute("/$countryCode/_main/account/_dashboard/saved-carts/$id")({
  staticData: {
    accountHeader: {
      title: "Saved cart",
      Title: SavedCartTitle,
      Badge: SavedCartBadge,
      Subtitle: SavedCartSubtitle,
      Actions: SavedCartActionsHeader,
      back: { href: "/account/saved-carts", label: "Back to saved carts" },
      ownCards: true,
    },
  },
  beforeLoad: ({ context }) => {
    if (!FEATURES.savedCarts || !context.catalogAccess.canOrder) {
      throw notFound()
    }
  },
  loader: async ({ params }) => {
    const [customer, savedCart] = await Promise.all([retrieveCustomer(), retrieveSavedCart(params.id)])
    if (!customer || !savedCart) {
      throw notFound()
    }
    const inCompany = customer.employee?.company.status === "active"
    // A colleague copies a shared cart only with `shop`, as the backend checks; the owner always can.
    const canCopy = savedCart.is_owner || (inCompany && (customer.employee?.permissions.includes("shop") ?? false))
    return { savedCart, inCompany, canCopy }
  },
  head: ({ loaderData }) => (loaderData ? { meta: [{ title: loaderData.savedCart.name }] } : {}),
  pendingComponent: AccountSpinner,
  component: SavedCartPage,
})

/** Laid out like the order detail page: the items, then a summary card beside them. */
function SavedCartPage() {
  const { savedCart, inCompany } = Route.useLoaderData()

  return (
    <div className="grid items-start gap-4 xlarge:grid-cols-cart" data-testid="saved-cart">
      <div className="flex min-w-0 flex-col gap-4">
        {savedCart.items.length ? (
          <LineItemsCard
            currencyCode={savedCart.currency_code}
            items={savedCart.items.map((item) => ({
              id: item.id,
              title: item.title,
              variantTitle: item.variant_title,
              thumbnail: item.thumbnail,
              sku: item.sku,
              productHandle: item.product_handle,
              unitPrice: item.unit_price,
              quantity: item.quantity,
              total: item.unit_price * item.quantity,
            }))}
          />
        ) : (
          <section className="rounded-3xl bg-card px-5 py-10 text-center text-sm text-muted-foreground">
            This cart has no items yet.
          </section>
        )}
      </div>
      <SavedCartSummary savedCart={savedCart} inCompany={inCompany} />
    </div>
  )
}

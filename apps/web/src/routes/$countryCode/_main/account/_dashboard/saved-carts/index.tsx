import { retrieveCustomer } from "@/lib/data/customer"
import { listSavedCarts } from "@/lib/data/saved-carts"
import { FEATURES } from "@/lib/features"
import AccountSpinner from "@/modules/account/components/account-spinner"
import SavedCartsList from "@/modules/account/components/saved-carts"
import { createFileRoute, notFound } from "@tanstack/react-router"

export const Route = createFileRoute("/$countryCode/_main/account/_dashboard/saved-carts/")({
  staticData: {
    accountHeader: { title: "Saved carts", ownCards: true },
  },
  beforeLoad: ({ context }) => {
    if (!FEATURES.savedCarts || !context.catalogAccess.canOrder) {
      throw notFound()
    }
  },
  loader: async () => {
    const [customer, savedCarts] = await Promise.all([retrieveCustomer(), listSavedCarts()])
    if (!customer) {
      throw notFound()
    }
    return { savedCarts, inCompany: customer.employee?.company.status === "active" }
  },
  head: () => ({
    meta: [
      { title: "Saved carts" },
      { name: "description", content: "Carts you saved to check out later, and carts your colleagues shared." },
    ],
  }),
  pendingComponent: AccountSpinner,
  component: SavedCarts,
})

function SavedCarts() {
  const { savedCarts, inCompany } = Route.useLoaderData()

  return <SavedCartsList savedCarts={savedCarts} inCompany={inCompany} />
}

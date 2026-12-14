import { retrieveCustomer } from "@/lib/data/customer"
import { listProductLists } from "@/lib/data/product-lists"
import { FEATURES } from "@/lib/features"
import AccountSpinner from "@/modules/account/components/account-spinner"
import ProductListsList from "@/modules/account/components/product-lists"
import { CreateProductListButton } from "@/modules/account/components/product-lists/product-list-actions"
import { createFileRoute, notFound } from "@tanstack/react-router"

export const Route = createFileRoute("/$countryCode/_main/account/_dashboard/lists/")({
  staticData: {
    accountHeader: { title: "Lists", Actions: CreateProductListButton, ownCards: true },
  },
  beforeLoad: ({ context }) => {
    if (!FEATURES.productLists || context.catalogAccess.signInToView) {
      throw notFound()
    }
  },
  loader: async () => {
    const [customer, productLists] = await Promise.all([retrieveCustomer(), listProductLists()])
    if (!customer) {
      throw notFound()
    }
    return { productLists, inCompany: customer.employee?.company.status === "active" }
  },
  head: () => ({
    meta: [
      { title: "Lists" },
      { name: "description", content: "Products you order again, and lists your colleagues shared." },
    ],
  }),
  pendingComponent: AccountSpinner,
  component: ProductLists,
})

function ProductLists() {
  const { productLists, inCompany } = Route.useLoaderData()

  return <ProductListsList productLists={productLists} inCompany={inCompany} />
}

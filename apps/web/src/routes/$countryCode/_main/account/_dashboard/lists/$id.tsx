import { retrieveCustomer } from "@/lib/data/customer"
import { retrieveProductList } from "@/lib/data/product-lists"
import { FEATURES } from "@/lib/features"
import { DetailRow } from "@/modules/account/components/account-card"
import AccountSpinner from "@/modules/account/components/account-spinner"
import {
  ownerName,
  ProductListActionsHeader,
  ProductListBadge,
  ProductListSubtitle,
  ProductListTitle,
} from "@/modules/account/components/product-lists/header"
import { ProductListSharing } from "@/modules/account/components/product-lists/product-list-actions"
import ProductListItems from "@/modules/account/components/product-lists/product-list-items"
import { createFileRoute, notFound } from "@tanstack/react-router"

export const Route = createFileRoute("/$countryCode/_main/account/_dashboard/lists/$id")({
  staticData: {
    accountHeader: {
      title: "List",
      Title: ProductListTitle,
      Badge: ProductListBadge,
      Subtitle: ProductListSubtitle,
      Actions: ProductListActionsHeader,
      back: { href: "/account/lists", label: "Back to lists" },
      ownCards: true,
    },
  },
  beforeLoad: ({ context }) => {
    if (!FEATURES.productLists || context.catalogAccess.signInToView) {
      throw notFound()
    }
  },
  loader: async ({ params }) => {
    const [customer, productList] = await Promise.all([retrieveCustomer(), retrieveProductList(params.id)])
    if (!customer || !productList) {
      throw notFound()
    }
    const inCompany = customer.employee?.company.status === "active"
    // A colleague adds a shared list to their cart or copies it only with `shop`, as the backend checks; the owner
    // always can.
    const canShop = productList.is_owner || (inCompany && (customer.employee?.permissions.includes("shop") ?? false))
    return { productList, inCompany, canShop }
  },
  head: ({ loaderData }) => (loaderData ? { meta: [{ title: loaderData.productList.name }] } : {}),
  pendingComponent: AccountSpinner,
  component: ProductListPage,
})

/** Laid out like the saved cart page: the items, then who made it and who can see it beside them. */
function ProductListPage() {
  const { productList, inCompany, canShop } = Route.useLoaderData()

  return (
    <div className="grid items-start gap-4 xlarge:grid-cols-cart" data-testid="product-list">
      <div className="flex min-w-0 flex-col gap-4">
        <ProductListItems productList={productList} canShop={canShop} />
      </div>
      <section className="flex flex-col gap-3 rounded-3xl bg-card p-5 text-card-foreground">
        <h2 className="text-lg font-semibold">About this list</h2>
        <div className="flex flex-col gap-2 rounded-xl bg-muted px-3.5 py-3">
          <DetailRow label="Made by">{productList.is_owner ? "You" : ownerName(productList)}</DetailRow>
          <DetailRow label="Visible to">
            <ProductListSharing productList={productList} inCompany={inCompany} />
          </DetailRow>
        </div>
        <p className="text-xs text-muted-foreground">
          Adding to your cart uses each item’s list quantity at your current prices. Items no longer sold are skipped.
        </p>
      </section>
    </div>
  )
}

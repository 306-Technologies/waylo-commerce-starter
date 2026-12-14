import { useMatch, useNavigate, useParams } from "@tanstack/react-router"
import { formatDateAndTime } from "@waylo-commerce/utils"
import type { FC } from "react"

import { useCatalogAccess } from "@/lib/context/catalog-access-context"
import type { ProductList } from "@/types/product-list"

import {
  AddListToCartButton,
  CopyProductListButton,
  DeleteProductListButton,
  RenameProductListButton,
} from "./product-list-actions"
import ProductListStatusBadge from "./product-list-status-badge"

// The account layout renders these before the page's loader data may be ready (SSR, pending
// navigation), so read it without throwing and render nothing until it arrives.
const useProductListDetail = () =>
  useMatch({
    from: "/$countryCode/_main/account/_dashboard/lists/$id",
    shouldThrow: false,
  })?.loaderData

// Typed as FC: the route names these in its staticData, so inferring them from its loader
// data would be circular.

export const ownerName = (productList: ProductList) =>
  [productList.owner.first_name, productList.owner.last_name].filter(Boolean).join(" ") || "A colleague"

export const ProductListTitle: FC = () => {
  const detail = useProductListDetail()
  return <>{detail?.productList.name ?? "List"}</>
}

export const ProductListBadge: FC = () => {
  const detail = useProductListDetail()
  return detail ? <ProductListStatusBadge productList={detail.productList} /> : null
}

/** "Made by you · updated Dec 9, 2026 at 1:11 pm". */
export const ProductListSubtitle: FC = () => {
  const detail = useProductListDetail()
  if (!detail) return null
  const { productList } = detail
  return (
    <>
      {productList.is_owner ? "Made by you" : `Shared by ${ownerName(productList)}`} · updated{" "}
      {formatDateAndTime(productList.updated_at)}
    </>
  )
}

/**
 * The owner's Delete and Rename sit first, apart from the cart action. A colleague with `shop` copies a shared list
 * into their own lists. "Add all to cart" shows only where the catalog takes orders.
 */
export const ProductListActionsHeader: FC = () => {
  const detail = useProductListDetail()
  const { canOrder } = useCatalogAccess()
  const { countryCode = "" } = useParams({ strict: false })
  const navigate = useNavigate()
  if (!detail) return null
  const { productList, canShop } = detail

  return (
    <div className="flex flex-wrap items-center gap-2">
      {productList.is_owner ? (
        <>
          <DeleteProductListButton
            productList={productList}
            onDeleted={() => void navigate({ href: `/${countryCode}/account/lists` })}
          />
          <RenameProductListButton productList={productList} />
        </>
      ) : (
        canShop && <CopyProductListButton productList={productList} />
      )}
      {canOrder && canShop && <AddListToCartButton productList={productList} />}
    </div>
  )
}

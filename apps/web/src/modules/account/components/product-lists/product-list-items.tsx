import { StatusBadge } from "@waylo-commerce/ui/components/badge"
import { Input } from "@waylo-commerce/ui/components/input"
import { toast } from "@waylo-commerce/ui/components/toaster"
import { cn } from "@waylo-commerce/ui/lib/utils"
import { useParams } from "@tanstack/react-router"
import { ShoppingCartIcon, Trash2Icon } from "lucide-react"
import { useState } from "react"

import { useCatalogAccess } from "@/lib/context/catalog-access-context"
import { addProductListToCart, removeProductListItem, updateProductListItem } from "@/lib/data/product-lists"
import { SMALL_BUTTON } from "@/modules/account/components/account-card"
import LocalizedClientLink from "@/modules/common/components/localized-client-link"
import type { ProductListDetail, ProductListItem } from "@/types/product-list"

import { cartToast } from "./product-list-actions"

const TH = "py-2 pl-4 font-medium first:pl-0"
const TD = "py-3 pl-4 first:pl-0"

const ProductCell = ({ item }: { item: ProductListItem }) => {
  const content = (
    <>
      <span className="size-11 shrink-0 overflow-hidden rounded-xl bg-muted">
        {item.thumbnail && <img src={item.thumbnail} alt="" loading="lazy" className="size-full object-cover" />}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-medium group-hover:underline" data-testid="product-name">
          {item.title ?? "Product no longer sold"}
        </span>
        {item.variant_title && <span className="truncate text-xs text-muted-foreground">{item.variant_title}</span>}
        {item.note && <span className="truncate text-xs text-muted-foreground">{item.note}</span>}
      </span>
    </>
  )

  return item.product_handle && item.available ? (
    <LocalizedClientLink
      href={`/products/${item.product_handle}`}
      className="group flex w-fit items-center gap-3 rounded-xl outline-none focus-visible:shadow-focus"
    >
      {content}
    </LocalizedClientLink>
  ) : (
    <span className="flex items-center gap-3">{content}</span>
  )
}

/**
 * The owner's quantity field. Saves when it loses focus or on Enter, never below one. Keyed by the saved quantity,
 * so it resets when that changes.
 */
const QuantityField = ({ listId, item }: { listId: string; item: ProductListItem }) => {
  const [value, setValue] = useState(String(item.quantity))
  const [busy, setBusy] = useState(false)

  const save = async () => {
    const quantity = Math.floor(Number(value))
    if (!Number.isFinite(quantity) || quantity < 1) {
      setValue(String(item.quantity))
      return
    }
    if (quantity === item.quantity) {
      return
    }
    setBusy(true)
    try {
      await updateProductListItem({ id: listId, itemId: item.id, quantity })
    } catch {
      toast.error("Couldn't change the quantity.")
      setValue(String(item.quantity))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Input
      type="number"
      size="small"
      min={1}
      step={1}
      inputMode="numeric"
      value={value}
      disabled={busy}
      aria-label={`Quantity of ${item.title ?? item.sku ?? "this item"}`}
      onChange={(event) => setValue(event.target.value)}
      onBlur={() => void save()}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.currentTarget.blur()
        }
      }}
      className="w-20 text-right font-mono"
      data-testid="product-list-item-quantity"
    />
  )
}

const ItemActions = ({
  listId,
  item,
  isOwner,
  canAdd,
}: {
  listId: string
  item: ProductListItem
  isOwner: boolean
  canAdd: boolean
}) => {
  const { countryCode = "" } = useParams({ strict: false })
  const [busy, setBusy] = useState<"cart" | "remove" | null>(null)

  const add = async () => {
    setBusy("cart")
    try {
      cartToast(await addProductListToCart({ id: listId, countryCode, itemIds: [item.id] }))
    } catch {
      toast.error("Couldn't add this item to your cart.")
    } finally {
      setBusy(null)
    }
  }

  const remove = async () => {
    setBusy("remove")
    try {
      await removeProductListItem({ id: listId, itemId: item.id })
    } catch {
      toast.error("Couldn't remove this item.")
      setBusy(null)
    }
  }

  return (
    <span className="flex items-center justify-end gap-1.5">
      {canAdd && item.available && (
        <button
          type="button"
          onClick={() => void add()}
          disabled={busy !== null}
          className={SMALL_BUTTON}
          data-testid="product-list-item-add"
        >
          <ShoppingCartIcon aria-hidden size={13} />
          {busy === "cart" ? "Adding…" : "Add"}
        </button>
      )}
      {isOwner && (
        <button
          type="button"
          onClick={() => void remove()}
          disabled={busy !== null}
          aria-label={`Remove ${item.title ?? item.sku ?? "this item"}`}
          className="rounded-lg p-1.5 text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-destructive focus-visible:shadow-focus disabled:pointer-events-none disabled:opacity-50"
          data-testid="product-list-item-remove"
        >
          <Trash2Icon aria-hidden size={15} />
        </button>
      )}
    </span>
  )
}

/** The list's products with their quantities. The owner edits quantities and removes items. */
const ProductListItems = ({ productList, canShop }: { productList: ProductListDetail; canShop: boolean }) => {
  const { canOrder } = useCatalogAccess()
  const { items } = productList

  return (
    <section className="flex flex-col gap-3 rounded-3xl bg-card px-5 pb-2 pt-5 text-card-foreground">
      <h2 className="flex items-baseline gap-2 text-lg font-semibold">
        Items
        <span className="font-mono text-2xs font-medium uppercase tracking-wider text-muted-foreground">
          {items.length} {items.length === 1 ? "item" : "items"}
        </span>
      </h2>
      {items.length ? (
        <div className="-mx-1 overflow-x-auto px-1">
          <table className="w-full min-w-[40rem] text-ui" data-testid="product-list-items">
            <thead>
              <tr className="border-b border-border text-left font-mono text-2xs font-medium uppercase tracking-wider text-muted-foreground">
                <th className={TH}>Product</th>
                <th className={cn(TH, "w-36")}>SKU</th>
                <th className={cn(TH, "w-24 text-right")}>Qty</th>
                <th className={cn(TH, "w-32")}>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-border last:border-0" data-testid="product-list-item">
                  <td className={TD}>
                    <span className="flex items-center gap-3">
                      <ProductCell item={item} />
                      {!item.available && <StatusBadge color="grey">Unavailable</StatusBadge>}
                    </span>
                  </td>
                  <td className={cn(TD, "font-mono text-muted-foreground")}>{item.sku ?? "—"}</td>
                  <td className={cn(TD, "text-right font-mono font-medium")}>
                    {productList.is_owner ? (
                      <span className="flex justify-end">
                        <QuantityField key={item.quantity} listId={productList.id} item={item} />
                      </span>
                    ) : (
                      item.quantity
                    )}
                  </td>
                  <td className={TD}>
                    <ItemActions
                      listId={productList.id}
                      item={item}
                      isOwner={productList.is_owner}
                      canAdd={canOrder && canShop}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="px-5 py-8 text-center text-sm text-muted-foreground" data-testid="product-list-empty">
          {productList.is_owner
            ? "This list has no items yet. Use “Add to list” on a product page to add some."
            : "This list has no items yet."}
        </p>
      )}
    </section>
  )
}

export default ProductListItems

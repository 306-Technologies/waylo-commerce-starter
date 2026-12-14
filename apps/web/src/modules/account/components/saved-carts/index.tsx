import { cn } from "@waylo-commerce/ui/lib/utils"
import { formatDateAndTime } from "@waylo-commerce/utils"
import { getRouteApi } from "@tanstack/react-router"
import { StatusBadge } from "@waylo-commerce/ui/components/badge"
import { BookmarkIcon } from "lucide-react"
import { useMemo, useState } from "react"

import { FilterChip, SearchField } from "@/modules/account/components/list-toolbar"
import LocalizedClientLink from "@/modules/common/components/localized-client-link"
import type { SavedCart } from "@/types/saved-cart"

import { ownerName } from "./header"
import SavedCartActions, { SavedCartSharing } from "./saved-cart-actions"

const mainRoute = getRouteApi("/$countryCode/_main")

const TH = "py-2 pr-4 font-medium"
const TD = "py-3 pr-4"

type Filter = "mine" | "shared"

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`

const matchesFilter = (savedCart: SavedCart, filter: Filter) =>
  filter === "mine" ? savedCart.is_owner : !savedCart.is_owner

/**
 * The Saved carts page card, laid out like Orders and Quotes: search, Mine / Shared with me
 * chips (company buyers only), then a row per cart.
 */
const SavedCartsList = ({ savedCarts, inCompany }: { savedCarts: SavedCart[]; inCompany: boolean }) => {
  const { cart } = mainRoute.useLoaderData()
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<Filter | null>(null)

  const matching = useMemo(() => {
    const term = query.trim().toLowerCase()
    return term
      ? savedCarts.filter(
          (savedCart) =>
            savedCart.name.toLowerCase().includes(term) || ownerName(savedCart).toLowerCase().includes(term)
        )
      : savedCarts
  }, [savedCarts, query])
  const shown = filter ? matching.filter((savedCart) => matchesFilter(savedCart, filter)) : matching
  const count = (key: Filter) => matching.filter((savedCart) => matchesFilter(savedCart, key)).length

  return (
    <section
      className="flex flex-col gap-3 rounded-3xl bg-card px-5 pb-4 pt-5 text-card-foreground"
      data-testid="saved-carts-wrapper"
    >
      <h2 className="flex items-baseline gap-2 text-lg font-semibold">
        All saved carts
        <span className="font-mono text-2xs font-medium uppercase tracking-wider text-muted-foreground">
          {plural(savedCarts.length, "cart")}
        </span>
      </h2>

      {savedCarts.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <SearchField
            label="Search saved carts"
            placeholder="Search by cart name or owner"
            value={query}
            onChange={setQuery}
          />
          {inCompany && (
            <>
              <FilterChip
                label="All"
                count={matching.length}
                active={filter === null}
                onClick={() => setFilter(null)}
              />
              <FilterChip
                label="Mine"
                count={count("mine")}
                active={filter === "mine"}
                onClick={() => setFilter("mine")}
              />
              <FilterChip
                label="Shared with me"
                count={count("shared")}
                active={filter === "shared"}
                onClick={() => setFilter("shared")}
              />
            </>
          )}
        </div>
      )}

      {shown.length ? (
        <div className="-mx-1 overflow-x-auto px-1">
          <table className="w-full min-w-[50rem] text-ui" data-testid="saved-carts">
            <thead>
              <tr className="border-b border-border text-left font-mono text-2xs font-medium uppercase tracking-wider text-muted-foreground">
                <th className={TH}>Cart</th>
                <th className={cn(TH, "w-40")}>Items</th>
                <th className={cn(TH, "w-52")}>Updated</th>
                <th className={cn(TH, "w-40")}>Visible to</th>
                <th className="w-40 py-2">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((savedCart) => (
                <tr key={savedCart.id} className="border-b border-border last:border-0" data-testid="saved-cart-row">
                  <td className={TD}>
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <LocalizedClientLink
                        href={`/account/saved-carts/${savedCart.id}`}
                        className="truncate font-semibold outline-none hover:underline focus-visible:underline"
                      >
                        {savedCart.name}
                      </LocalizedClientLink>
                      <span className="flex items-center gap-2 text-xs text-muted-foreground">
                        {savedCart.is_owner ? "Saved by you" : `Saved by ${ownerName(savedCart)}`}
                        {cart?.id === savedCart.cart_id && <StatusBadge color="orange">Open in your cart</StatusBadge>}
                      </span>
                    </span>
                  </td>
                  <td className={cn(TD, "whitespace-nowrap")}>
                    {plural(savedCart.item_count, "item")}
                    <span className="block text-xs text-muted-foreground">
                      {plural(savedCart.line_count, "product line")}
                    </span>
                  </td>
                  <td className={cn(TD, "whitespace-nowrap text-muted-foreground")}>
                    {formatDateAndTime(savedCart.updated_at)}
                  </td>
                  <td className={TD}>
                    <SavedCartSharing savedCart={savedCart} inCompany={inCompany} />
                  </td>
                  <td className="py-3">
                    <SavedCartActions savedCart={savedCart} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="py-6 text-center text-sm text-muted-foreground" data-testid="saved-carts-empty">
          {savedCarts.length
            ? "No saved carts match these filters."
            : "No saved carts yet. Use “Save for later” on your cart to keep one."}
        </p>
      )}

      <p className="flex items-center gap-2.5 rounded-xl bg-muted px-3.5 py-3 text-ui text-muted-foreground">
        <BookmarkIcon aria-hidden size={15} className="shrink-0" />
        {inCompany
          ? "View a cart to see what’s in it, add its items to your cart, or open it to change it and check out. Share one with your company and colleagues can add its items to their own cart."
          : "View a cart to see what’s in it, add its items to your cart, or open it to change it and check out."}
      </p>
    </section>
  )
}

export default SavedCartsList

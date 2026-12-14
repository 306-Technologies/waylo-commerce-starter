import { cn } from "@waylo-commerce/ui/lib/utils"
import { formatDateAndTime } from "@waylo-commerce/utils"
import { ListChecksIcon } from "lucide-react"
import { useMemo, useState } from "react"

import { FilterChip, SearchField } from "@/modules/account/components/list-toolbar"
import LocalizedClientLink from "@/modules/common/components/localized-client-link"
import type { ProductList } from "@/types/product-list"

import { ownerName } from "./header"
import ProductListActions, { ProductListSharing } from "./product-list-actions"
import ProductListStatusBadge from "./product-list-status-badge"

const TH = "py-2 pr-4 font-medium"
const TD = "py-3 pr-4"

type Filter = "mine" | "shared"

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`

const matchesFilter = (productList: ProductList, filter: Filter) =>
  filter === "mine" ? productList.is_owner : !productList.is_owner

/**
 * The Lists page card, laid out like Saved carts: search, Mine / Shared with me chips (company
 * buyers only), then a row per list.
 */
const ProductListsList = ({ productLists, inCompany }: { productLists: ProductList[]; inCompany: boolean }) => {
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<Filter | null>(null)

  const matching = useMemo(() => {
    const term = query.trim().toLowerCase()
    return term
      ? productLists.filter(
          (productList) =>
            productList.name.toLowerCase().includes(term) || ownerName(productList).toLowerCase().includes(term)
        )
      : productLists
  }, [productLists, query])
  const shown = filter ? matching.filter((productList) => matchesFilter(productList, filter)) : matching
  const count = (key: Filter) => matching.filter((productList) => matchesFilter(productList, key)).length

  return (
    <section
      className="flex flex-col gap-3 rounded-3xl bg-card px-5 pb-4 pt-5 text-card-foreground"
      data-testid="product-lists-wrapper"
    >
      <h2 className="flex items-baseline gap-2 text-lg font-semibold">
        All lists
        <span className="font-mono text-2xs font-medium uppercase tracking-wider text-muted-foreground">
          {plural(productLists.length, "list")}
        </span>
      </h2>

      {productLists.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <SearchField
            label="Search lists"
            placeholder="Search by list name or owner"
            value={query}
            onChange={setQuery}
          />
          {inCompany && (
            <>
              <FilterChip label="All" count={matching.length} active={filter === null} onClick={() => setFilter(null)} />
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
          <table className="w-full min-w-[50rem] text-ui" data-testid="product-lists">
            <thead>
              <tr className="border-b border-border text-left font-mono text-2xs font-medium uppercase tracking-wider text-muted-foreground">
                <th className={TH}>List</th>
                <th className={cn(TH, "w-32")}>Items</th>
                <th className={cn(TH, "w-52")}>Updated</th>
                <th className={cn(TH, "w-40")}>Visible to</th>
                <th className="w-40 py-2">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((productList) => (
                <tr key={productList.id} className="border-b border-border last:border-0" data-testid="product-list-row">
                  <td className={TD}>
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <LocalizedClientLink
                        href={`/account/lists/${productList.id}`}
                        className="truncate font-semibold outline-none hover:underline focus-visible:underline"
                      >
                        {productList.name}
                      </LocalizedClientLink>
                      <span className="flex items-center gap-2 text-xs text-muted-foreground">
                        {productList.is_owner ? "Made by you" : `Made by ${ownerName(productList)}`}
                        <ProductListStatusBadge productList={productList} />
                      </span>
                    </span>
                  </td>
                  <td className={cn(TD, "whitespace-nowrap")}>{plural(productList.item_count, "item")}</td>
                  <td className={cn(TD, "whitespace-nowrap text-muted-foreground")}>
                    {formatDateAndTime(productList.updated_at)}
                  </td>
                  <td className={TD}>
                    <ProductListSharing productList={productList} inCompany={inCompany} />
                  </td>
                  <td className="py-3">
                    <ProductListActions productList={productList} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="py-6 text-center text-sm text-muted-foreground" data-testid="product-lists-empty">
          {productLists.length
            ? "No lists match these filters."
            : "No lists yet. Use “Add to list” on a product page, or start one with New list."}
        </p>
      )}

      <p className="flex items-center gap-2.5 rounded-xl bg-muted px-3.5 py-3 text-ui text-muted-foreground">
        <ListChecksIcon aria-hidden size={15} className="shrink-0" />
        {inCompany
          ? "Keep the products you order again with their usual quantities, and add a whole list to your cart at once. Share a list with your company and colleagues can use it too."
          : "Keep the products you order again with their usual quantities, and add a whole list to your cart at once."}
      </p>
    </section>
  )
}

export default ProductListsList

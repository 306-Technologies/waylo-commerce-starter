import { convertToLocale } from "@/lib/util/money"
import LocalizedClientLink from "@/modules/common/components/localized-client-link"
import { cn } from "@waylo-commerce/ui/lib/utils"
import type { ReactNode } from "react"

const TH = "py-2 pl-4 font-medium first:pl-0"
const TD = "py-3 pl-4 first:pl-0"

export type LineItemRow = {
  id: string
  title: string
  variantTitle?: string | null
  thumbnail?: string | null
  sku?: string | null
  /** The product's handle. The row links to its page when set. */
  productHandle?: string | null
  unitPrice: number
  quantity: number
  total: number
}

const ProductCell = ({ item }: { item: LineItemRow }) => {
  const content = (
    <>
      <span className="size-11 shrink-0 overflow-hidden rounded-xl bg-muted">
        {item.thumbnail && <img src={item.thumbnail} alt="" loading="lazy" className="size-full object-cover" />}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-medium group-hover:underline" data-testid="product-name">
          {item.title}
        </span>
        {item.variantTitle && <span className="truncate text-xs text-muted-foreground">{item.variantTitle}</span>}
      </span>
    </>
  )

  return item.productHandle ? (
    <LocalizedClientLink
      href={`/products/${item.productHandle}`}
      className="group flex w-fit items-center gap-3 rounded-xl outline-none focus-visible:shadow-focus"
      data-testid="product-link"
    >
      {content}
    </LocalizedClientLink>
  ) : (
    <span className="flex items-center gap-3">{content}</span>
  )
}

/**
 * A card of line items: product, SKU, unit price, quantity and line total (Figma "Card/Items"). The order and saved
 * cart pages use it.
 */
const LineItemsCard = ({
  items,
  currencyCode,
  title = "Items",
  footer,
}: {
  items: LineItemRow[]
  currencyCode: string
  title?: string
  /** Under the table, such as a note about prices. */
  footer?: ReactNode
}) => {
  const units = items.reduce((sum, item) => sum + item.quantity, 0)
  const money = (amount: number) => convertToLocale({ amount, currency_code: currencyCode })

  return (
    <section className="flex flex-col gap-3 rounded-3xl bg-card px-5 pb-2 pt-5 text-card-foreground">
      <h2 className="flex items-baseline gap-2 text-lg font-semibold">
        {title}
        <span className="font-mono text-2xs font-medium uppercase tracking-wider text-muted-foreground">
          {items.length} {items.length === 1 ? "line" : "lines"} · {units} {units === 1 ? "unit" : "units"}
        </span>
      </h2>
      <div className="-mx-1 overflow-x-auto px-1">
        <table className="w-full min-w-[40rem] text-ui">
          <thead>
            <tr className="border-b border-border text-left font-mono text-2xs font-medium uppercase tracking-wider text-muted-foreground">
              <th className={TH}>Product</th>
              <th className={cn(TH, "w-36")}>SKU</th>
              <th className={cn(TH, "w-24 text-right")}>Unit</th>
              <th className={cn(TH, "w-16 text-right")}>Qty</th>
              <th className={cn(TH, "w-28 text-right")}>Total</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-b border-border last:border-0" data-testid="product-row">
                <td className={TD}>
                  <ProductCell item={item} />
                </td>
                <td className={cn(TD, "font-mono text-muted-foreground")}>{item.sku ?? "—"}</td>
                <td className={cn(TD, "whitespace-nowrap text-right")}>{money(item.unitPrice)}</td>
                <td className={cn(TD, "text-right font-mono font-medium")} data-testid="product-quantity">
                  {item.quantity}
                </td>
                <td className={cn(TD, "whitespace-nowrap text-right font-semibold")}>{money(item.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {footer}
    </section>
  )
}

export default LineItemsCard

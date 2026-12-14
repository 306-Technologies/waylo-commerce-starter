import LineItemsCard from "@/modules/account/components/line-items-card"
import type { HttpTypes } from "@medusajs/types"

/** The order's lines: product, SKU, unit price, quantity and line total (Figma "Card/Items"). */
const OrderItems = ({ order }: { order: HttpTypes.StoreOrder }) => (
  <LineItemsCard
    currencyCode={order.currency_code}
    items={(order.items ?? []).map((item) => ({
      id: item.id,
      title: item.product_title ?? item.title,
      variantTitle: item.variant_title,
      thumbnail: item.thumbnail,
      sku: item.variant_sku,
      productHandle: item.product_handle,
      unitPrice: item.unit_price,
      quantity: item.quantity,
      total: item.subtotal,
    }))}
  />
)

export default OrderItems

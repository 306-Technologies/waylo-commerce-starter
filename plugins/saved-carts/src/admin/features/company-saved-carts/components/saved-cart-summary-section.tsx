import { NoRecords } from "@medusajs/dashboard/components"
import { getLocaleAmount } from "@medusajs/dashboard/lib"
import { Container, Heading } from "@medusajs/ui"
import { OrderCost, OrderCostGroup, OrderLineItem } from "@waylo-commerce/admin-ui/components/order-summary"
import type { AdminSavedCartDetail } from "../api"

// The cart's lines in the order page's line item row, as on the quote page. Prices are the ones stored on the cart.
export const SavedCartSummarySection = ({ savedCart }: { savedCart: AdminSavedCartDetail }) => {
  const currency = savedCart.currency_code

  return (
    <Container className="divide-y divide-dashed p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <Heading level="h2">Summary</Heading>
      </div>
      {savedCart.items.length ? (
        <>
          <div>
            {savedCart.items.map((item) => (
              <OrderLineItem
                key={item.id}
                item={{
                  id: item.id,
                  title: item.title,
                  thumbnail: item.thumbnail,
                  variant_sku: item.sku,
                  variant_title: item.variant_title,
                  unit_price: item.unit_price,
                  quantity: item.quantity,
                  subtotal: item.subtotal,
                }}
                currencyCode={currency}
              />
            ))}
          </div>
          <OrderCostGroup>
            <OrderCost emphasis label="Item subtotal" value={getLocaleAmount(savedCart.item_subtotal, currency)} />
          </OrderCostGroup>
        </>
      ) : (
        <NoRecords title="No items" message="There are no items to display." />
      )}
    </Container>
  )
}

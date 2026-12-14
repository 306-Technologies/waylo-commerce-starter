import { NoRecords, Thumbnail } from "@medusajs/dashboard/components"
import { Container, Heading, Text } from "@medusajs/ui"
import type { OrderScheduleDetail } from "../types"

// Prices aren't stored: each run builds a cart at that day's prices.
export const ScheduleItemsSection = ({ schedule }: { schedule: OrderScheduleDetail }) => (
  <Container className="divide-y p-0">
    <div className="flex items-center justify-between px-6 py-4">
      <Heading level="h2">Items</Heading>
      <Text size="small" className="text-ui-fg-subtle">
        Priced when each order is placed
      </Text>
    </div>
    {schedule.items.length ? (
      schedule.items.map((item) => (
        <div key={item.variant_id} className="flex items-center gap-x-4 px-6 py-4">
          <Thumbnail src={item.thumbnail ?? undefined} />
          <div className="flex min-w-0 flex-1 flex-col">
            <Text size="small" weight="plus" className="truncate">
              {item.title ?? "Deleted product"}
            </Text>
            <Text size="small" className="text-ui-fg-subtle truncate">
              {[item.variant_title, item.sku].filter(Boolean).join(" · ") || item.variant_id}
            </Text>
          </div>
          <Text size="small">{item.quantity}x</Text>
        </div>
      ))
    ) : (
      <NoRecords title="No items" message="There are no items to display." />
    )}
  </Container>
)

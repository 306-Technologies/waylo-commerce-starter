import { SectionRow } from "@medusajs/dashboard/components"
import { Container, Copy, Heading, Text } from "@medusajs/ui"
import { formatDateAndTime } from "@waylo-commerce/utils"
import type { AdminSavedCartDetail } from "../api"
import { SavedCartStatusBadge } from "./saved-cart-status-badge"

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`

export const SavedCartGeneralSection = ({ savedCart }: { savedCart: AdminSavedCartDetail }) => (
  <Container className="divide-y p-0">
    <div className="flex items-center justify-between px-6 py-4">
      <div className="flex items-center gap-x-3">
        <Heading>{savedCart.name}</Heading>
        <SavedCartStatusBadge savedCart={savedCart} size="xsmall" />
      </div>
    </div>
    <SectionRow
      title="Cart ID"
      value={
        <div className="flex items-center gap-x-2">
          <Text size="small" leading="compact">
            {savedCart.cart_id}
          </Text>
          <Copy content={savedCart.cart_id} className="text-ui-fg-muted" />
        </div>
      }
    />
    <SectionRow
      title="Items"
      value={`${plural(savedCart.item_count, "item")} · ${plural(savedCart.line_count, "line")}`}
    />
    <SectionRow title="Saved" value={formatDateAndTime(savedCart.created_at)} />
    <SectionRow title="Updated" value={formatDateAndTime(savedCart.updated_at)} />
    {savedCart.checked_out_at && (
      <SectionRow title="Checked out" value={formatDateAndTime(savedCart.checked_out_at)} />
    )}
  </Container>
)

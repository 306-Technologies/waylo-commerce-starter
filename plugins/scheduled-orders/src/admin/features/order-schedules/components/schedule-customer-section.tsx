import { SectionRow } from "@medusajs/dashboard/components"
import { PersonSection } from "@waylo-commerce/admin-ui"
import type { OrderScheduleAddress, OrderScheduleDetail } from "../types"

const addressText = (address: OrderScheduleAddress | null) =>
  address
    ? [
        [address.first_name, address.last_name].filter(Boolean).join(" "),
        address.company,
        address.address_1,
        address.address_2,
        [address.postal_code, address.city, address.province].filter(Boolean).join(" "),
        address.country_code.toUpperCase(),
      ]
        .filter(Boolean)
        .join(", ")
    : "-"

export const ScheduleCustomerSection = ({ schedule }: { schedule: OrderScheduleDetail }) => (
  <PersonSection
    title="Customer"
    person={schedule.owner}
    to={`/customers/${schedule.owner.customer_id}`}
    company={schedule.company ? { to: `/companies/${schedule.company.id}`, name: schedule.company.name } : null}
  >
    <SectionRow title="Shipping address" value={addressText(schedule.shipping_address)} />
    <SectionRow title="Billing address" value={addressText(schedule.billing_address)} />
  </PersonSection>
)

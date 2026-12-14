import { PersonSection } from "@waylo-commerce/admin-ui"
import type { AdminSavedCartDetail } from "../api"

export const SavedCartOwnerSection = ({ savedCart }: { savedCart: AdminSavedCartDetail }) => (
  <PersonSection
    title="Saved by"
    person={{
      first_name: savedCart.owner.first_name,
      last_name: savedCart.owner.last_name,
      email: savedCart.owner.email,
    }}
    to={`/customers/${savedCart.owner.customer_id}`}
    company={savedCart.company ? { to: `/companies/${savedCart.company.id}`, name: savedCart.company.name } : null}
  />
)

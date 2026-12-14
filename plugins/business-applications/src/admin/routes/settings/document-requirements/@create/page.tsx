import { RouteFocusModal } from "@medusajs/dashboard/components"
import { CountryCreateForm } from "../../../../features/document-requirements/components/country-create-form"

const CreateDocumentRegionPage = () => (
  <RouteFocusModal prev="/settings/document-requirements">
    <CountryCreateForm />
  </RouteFocusModal>
)

export default CreateDocumentRegionPage

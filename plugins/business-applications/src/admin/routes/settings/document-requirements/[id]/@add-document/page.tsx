import { RouteDrawer } from "@medusajs/dashboard/components"
import { useParams } from "react-router-dom"
import { RequirementDrawer } from "../../../../../features/document-requirements/components/requirement-drawer"
import { useDocumentRegion } from "../../../../../features/document-requirements/queries"

const AddDocumentRequirementPage = () => {
  const { id = "" } = useParams()
  const { data, error } = useDocumentRegion(id)

  if (error) {
    throw error
  }

  return <RouteDrawer>{data && <RequirementDrawer region={data.document_region} />}</RouteDrawer>
}

export default AddDocumentRequirementPage

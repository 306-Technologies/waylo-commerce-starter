import { RouteDrawer } from "@medusajs/dashboard/components"
import { useParams } from "react-router-dom"
import { RequirementDrawer } from "../../../../../../features/document-requirements/components/requirement-drawer"
import { useDocumentRegion } from "../../../../../../features/document-requirements/queries"

const EditDocumentRequirementPage = () => {
  const { id = "", requirement_id = "" } = useParams()
  const { data, error } = useDocumentRegion(id)

  if (error) {
    throw error
  }

  const requirement = data?.document_region.requirements.find((candidate) => candidate.id === requirement_id)

  return (
    <RouteDrawer>
      {data && requirement && <RequirementDrawer region={data.document_region} requirement={requirement} />}
    </RouteDrawer>
  )
}

export default EditDocumentRequirementPage

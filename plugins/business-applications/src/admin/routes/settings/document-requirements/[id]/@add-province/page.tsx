import { RouteDrawer } from "@medusajs/dashboard/components"
import { useParams } from "react-router-dom"
import { ProvinceDrawer } from "../../../../../features/document-requirements/components/province-drawer"
import { useDocumentRegion } from "../../../../../features/document-requirements/queries"

const AddDocumentProvincePage = () => {
  const { id = "" } = useParams()
  const { data, error } = useDocumentRegion(id)

  if (error) {
    throw error
  }

  return <RouteDrawer>{data && <ProvinceDrawer country={data.document_region} />}</RouteDrawer>
}

export default AddDocumentProvincePage

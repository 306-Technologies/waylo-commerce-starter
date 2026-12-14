import { RouteDrawer } from "@medusajs/dashboard/components"
import { useParams } from "react-router-dom"
import { RejectDrawer } from "../../../../features/business-applications/components/reject-drawer"
import { useBusinessApplication } from "../../../../features/business-applications/queries"

const RejectBusinessApplicationPage = () => {
  const { id = "" } = useParams()
  const { data, error } = useBusinessApplication(id)

  if (error) {
    throw error
  }

  return <RouteDrawer>{data && <RejectDrawer application={data.business_application} />}</RouteDrawer>
}

export default RejectBusinessApplicationPage

import { LayoutComposer } from "@medusajs/dashboard/components"
import { Container, Text } from "@medusajs/ui"
import { type LoaderFunctionArgs, Outlet, useParams } from "react-router-dom"
import { businessApplicationsApi } from "../../../features/business-applications/api"
import { ApplicationApplicantSection } from "../../../features/business-applications/components/application-applicant-section"
import { ApplicationDocumentsSection } from "../../../features/business-applications/components/application-documents-section"
import { ApplicationFieldsSection } from "../../../features/business-applications/components/application-fields-section"
import { ApplicationGeneralSection } from "../../../features/business-applications/components/application-general-section"
import { ApplicationReviewSection } from "../../../features/business-applications/components/application-review-section"
import { ApplicationSignatureSection } from "../../../features/business-applications/components/application-signature-section"
import { applicationName } from "../../../features/business-applications/labels"
import { useBusinessApplication } from "../../../features/business-applications/queries"
import type { BusinessApplicationResponse } from "../../../features/business-applications/types"

export const loader = async ({ params }: LoaderFunctionArgs): Promise<BusinessApplicationResponse> => {
  if (!params.id) {
    throw new Error("Business application ID is missing")
  }
  return businessApplicationsApi.retrieve(params.id)
}

export const handle = {
  breadcrumb: ({ data }: { data?: BusinessApplicationResponse }) =>
    data ? applicationName(data.business_application) : undefined,
}

const BusinessApplicationPage = () => {
  const { id = "" } = useParams()
  const { data, isLoading, isError } = useBusinessApplication(id)

  if (isLoading) {
    return (
      <Container className="px-6 py-4">
        <Text size="small" className="text-ui-fg-subtle">
          Loading…
        </Text>
      </Container>
    )
  }

  if (isError || !data) {
    return (
      <Container className="px-6 py-4">
        <Text size="small" className="text-ui-fg-error">
          Couldn't load application.
        </Text>
      </Container>
    )
  }

  const application = data.business_application

  return (
    <>
      <LayoutComposer
        widgetsZonePrefix="business_application.details"
        preferredLayoutId="core:two-column"
        data={application}
        sections={{
          main: (
            <>
              <LayoutComposer.Entry id="BusinessApplicationGeneralSection">
                <ApplicationGeneralSection application={application} />
              </LayoutComposer.Entry>
              <LayoutComposer.Entry id="BusinessApplicationDocumentsSection">
                <ApplicationDocumentsSection application={application} />
              </LayoutComposer.Entry>
              <LayoutComposer.Entry id="BusinessApplicationFieldsSection">
                <ApplicationFieldsSection application={application} />
              </LayoutComposer.Entry>
            </>
          ),
          side: (
            <>
              <LayoutComposer.Entry id="BusinessApplicationApplicantSection">
                <ApplicationApplicantSection application={application} />
              </LayoutComposer.Entry>
              <LayoutComposer.Entry id="BusinessApplicationReviewSection">
                <ApplicationReviewSection application={application} />
              </LayoutComposer.Entry>
              <LayoutComposer.Entry id="BusinessApplicationSignatureSection">
                <ApplicationSignatureSection application={application} />
              </LayoutComposer.Entry>
            </>
          ),
        }}
      />
      <Outlet />
    </>
  )
}

export default BusinessApplicationPage

import { LayoutComposer } from "@medusajs/dashboard/components"
import { Container, Text } from "@medusajs/ui"
import { type LoaderFunctionArgs, Outlet, useParams } from "react-router-dom"
import { documentRequirementsApi } from "../../../../features/document-requirements/api"
import { CountryDocumentsSection } from "../../../../features/document-requirements/components/country-documents-section"
import { RegionDocumentsSection } from "../../../../features/document-requirements/components/region-documents-section"
import { RegionGeneralSection } from "../../../../features/document-requirements/components/region-general-section"
import { RegionProvincesSection } from "../../../../features/document-requirements/components/region-provinces-section"
import { useDocumentRegion } from "../../../../features/document-requirements/queries"
import {
  type DocumentRegionResponse,
  isProvince,
  regionName,
} from "../../../../features/document-requirements/types"

export const loader = async ({ params }: LoaderFunctionArgs): Promise<DocumentRegionResponse> => {
  if (!params.id) {
    throw new Error("Document region ID is missing")
  }
  return documentRequirementsApi.retrieveRegion(params.id)
}

export const handle = {
  breadcrumb: ({ data }: { data?: DocumentRegionResponse }) =>
    data ? regionName(data.document_region) : undefined,
}

const DocumentRegionPage = () => {
  const { id = "" } = useParams()
  const { data, isLoading, isError } = useDocumentRegion(id)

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
          Couldn't load document requirements.
        </Text>
      </Container>
    )
  }

  const region = data.document_region

  return (
    <>
      <LayoutComposer
        widgetsZonePrefix="document_region.details"
        preferredLayoutId="core:single-column"
        data={region}
        sections={{
          main: (
            <>
              <LayoutComposer.Entry id="DocumentRegionGeneralSection">
                <RegionGeneralSection region={region} />
              </LayoutComposer.Entry>
              <LayoutComposer.Entry id="DocumentRegionDocumentsSection">
                <RegionDocumentsSection region={region} />
              </LayoutComposer.Entry>
              {isProvince(region) ? (
                <LayoutComposer.Entry id="DocumentRegionCountryDocumentsSection">
                  <CountryDocumentsSection province={region} />
                </LayoutComposer.Entry>
              ) : (
                <LayoutComposer.Entry id="DocumentRegionProvincesSection">
                  <RegionProvincesSection country={region} />
                </LayoutComposer.Entry>
              )}
            </>
          ),
        }}
      />
      <Outlet />
    </>
  )
}

export default DocumentRegionPage

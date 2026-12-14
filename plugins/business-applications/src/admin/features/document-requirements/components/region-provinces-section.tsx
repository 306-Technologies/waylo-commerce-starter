import { ActionMenu, NoRecords } from "@medusajs/dashboard/components"
import { Plus, TriangleRightMini } from "@medusajs/icons"
import { Container, Text } from "@medusajs/ui"
import { Link } from "react-router-dom"
import { ALL_PROVINCES_LIMIT, useDocumentRegions } from "../queries"
import type { DocumentRegion } from "../types"
import { SectionHeader } from "./section-header"

export const RegionProvincesSection = ({ country }: { country: DocumentRegion }) => {
  const { data, isLoading, isError } = useDocumentRegions({ parent_id: country.id, limit: ALL_PROVINCES_LIMIT })
  const provinces = data?.document_regions ?? []

  return (
    <Container className="divide-y p-0">
      <SectionHeader
        title="States or provinces"
        description="Add or replace documents where a state or province needs different ones."
        actions={<ActionMenu groups={[{ actions: [{ icon: <Plus />, label: "Add", to: "add-province" }] }]} />}
      />
      {isLoading ? (
        <Text size="small" className="px-6 py-4 text-ui-fg-subtle">
          Loading…
        </Text>
      ) : isError ? (
        <Text size="small" className="px-6 py-4 text-ui-fg-error">
          Couldn't load states or provinces.
        </Text>
      ) : provinces.length === 0 ? (
        <NoRecords title="No states or provinces" message="There are no states or provinces to display." />
      ) : (
        provinces.map((province) => (
          <Link
            key={province.id}
            to={`/settings/document-requirements/${province.id}`}
            className="flex items-center justify-between px-6 py-3 outline-none hover:bg-ui-bg-base-hover"
          >
            <Text size="small" weight="plus" leading="compact">
              {province.province_code?.toUpperCase()}
            </Text>
            <div className="flex items-center gap-x-2 text-ui-fg-muted">
              <Text size="small" className="tabular-nums">
                {province.requirements.length} {province.requirements.length === 1 ? "document" : "documents"}
              </Text>
              <TriangleRightMini />
            </div>
          </Link>
        ))
      )}
    </Container>
  )
}

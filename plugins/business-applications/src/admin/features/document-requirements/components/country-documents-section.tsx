import { NoRecords } from "@medusajs/dashboard/components"
import { Badge, Container, Text } from "@medusajs/ui"
import { Link } from "react-router-dom"
import { useDocumentRegion } from "../queries"
import { type DocumentRegion, regionName } from "../types"
import { RequirementBadges } from "./requirement-badges"
import { SectionHeader } from "./section-header"

// A state's page shows what applicants there also get from the country, and which of those the state replaces.
export const CountryDocumentsSection = ({ province }: { province: DocumentRegion }) => {
  const { data, isLoading, isError } = useDocumentRegion(province.parent_id ?? "")
  const country = data?.document_region
  const replaced = new Set(province.requirements.map((requirement) => requirement.code))

  return (
    <Container className="divide-y p-0">
      <SectionHeader
        title={country ? `From ${regionName(country)}` : "From the country"}
        description="Applicants here also upload these."
      />
      {isLoading ? (
        <Text size="small" className="px-6 py-4 text-ui-fg-subtle">
          Loading…
        </Text>
      ) : isError || !country ? (
        <Text size="small" className="px-6 py-4 text-ui-fg-error">
          Couldn't load the country's documents.
        </Text>
      ) : country.requirements.length === 0 ? (
        <NoRecords title="No documents" message="There are no documents to display." />
      ) : (
        country.requirements.map((requirement) => (
          <div key={requirement.id} className="flex items-center justify-between gap-x-4 px-6 py-3">
            <div className="flex flex-col">
              <Text
                size="small"
                weight="plus"
                leading="compact"
                className={replaced.has(requirement.code) ? "text-ui-fg-muted line-through" : undefined}
              >
                {requirement.name}
              </Text>
              <Text size="small" className="font-mono text-ui-fg-subtle">
                {requirement.code}
              </Text>
            </div>
            {replaced.has(requirement.code) ? (
              <Badge size="2xsmall" color="orange">
                Replaced here
              </Badge>
            ) : (
              <RequirementBadges requirement={requirement} />
            )}
          </div>
        ))
      )}
      {country && (
        <div className="px-6 py-3">
          <Link
            to={`/settings/document-requirements/${country.id}`}
            className="txt-compact-small text-ui-fg-interactive hover:text-ui-fg-interactive-hover"
          >
            Edit {regionName(country)}'s documents
          </Link>
        </div>
      )}
    </Container>
  )
}

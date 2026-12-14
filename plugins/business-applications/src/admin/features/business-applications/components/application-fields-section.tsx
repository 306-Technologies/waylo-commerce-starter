import { SectionRow } from "@medusajs/dashboard/components"
import { Container, Heading } from "@medusajs/ui"
import { FIELD_ROWS } from "../labels"
import type { BusinessApplication } from "../types"

export const ApplicationFieldsSection = ({ application }: { application: BusinessApplication }) => (
  <Container className="divide-y p-0">
    <div className="px-6 py-4">
      <Heading level="h2">Details</Heading>
    </div>
    {FIELD_ROWS.map((row) => (
      <SectionRow key={row.key} title={row.label} value={application.fields[row.key] || "-"} />
    ))}
  </Container>
)

import { SectionRow } from "@medusajs/dashboard/components"
import { Container, Heading } from "@medusajs/ui"
import { formatDateAndTime } from "@waylo-commerce/utils"
import { Link } from "react-router-dom"
import type { BusinessApplication } from "../types"

const when = (value: string | null): string => (value ? formatDateAndTime(value) : "-")

export const ApplicationReviewSection = ({ application }: { application: BusinessApplication }) => (
  <Container className="divide-y p-0">
    <div className="px-6 py-4">
      <Heading level="h2">Review</Heading>
    </div>
    <SectionRow title="Submitted" value={when(application.submitted_at)} />
    <SectionRow title="Reviewed" value={when(application.reviewed_at)} />
    <SectionRow
      title="Company"
      value={
        application.company_id ? (
          <Link
            to={`/companies/${application.company_id}`}
            className="text-ui-fg-interactive hover:text-ui-fg-interactive-hover"
          >
            View company
          </Link>
        ) : (
          "-"
        )
      }
    />
  </Container>
)

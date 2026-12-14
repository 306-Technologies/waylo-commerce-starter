import { SectionRow } from "@medusajs/dashboard/components"
import { Container, Heading } from "@medusajs/ui"
import { Link } from "react-router-dom"
import { applicationLocation } from "../labels"
import type { BusinessApplication } from "../types"

const LINK = "text-ui-fg-interactive hover:text-ui-fg-interactive-hover"

export const ApplicationApplicantSection = ({ application }: { application: BusinessApplication }) => (
  <Container className="divide-y p-0">
    <div className="px-6 py-4">
      <Heading level="h2">Applicant</Heading>
    </div>
    <SectionRow
      title="Customer"
      value={
        <Link to={`/customers/${application.customer_id}`} className={LINK}>
          {application.email}
        </Link>
      }
    />
    <SectionRow title="Location" value={applicationLocation(application)} />
  </Container>
)

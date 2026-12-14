import { NoRecords } from "@medusajs/dashboard/components"
import { Badge, Container, Heading, Text } from "@medusajs/ui"
import { documentFileUrl } from "../labels"
import type { ApplicationDocument, BusinessApplication } from "../types"

const DocumentSide = ({
  applicationId,
  label,
  document,
}: {
  applicationId: string
  label: string
  document: ApplicationDocument | undefined
}) => {
  if (!document) {
    return (
      <div className="flex h-20 w-24 items-center justify-center rounded-md border border-dashed">
        <Text size="xsmall" className="text-ui-fg-muted">
          No {label.toLowerCase()}
        </Text>
      </div>
    )
  }
  const url = documentFileUrl(applicationId, document.id)
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="flex flex-col gap-y-1">
      {document.mime_type.startsWith("image/") ? (
        <img src={url} alt={`${document.requirement_name}, ${label.toLowerCase()}`} className="h-20 w-24 rounded-md border object-cover" />
      ) : (
        <div className="flex h-20 w-24 items-center justify-center rounded-md border bg-ui-bg-component">
          <Text size="xsmall" className="text-ui-fg-subtle">
            PDF
          </Text>
        </div>
      )}
      <Text size="xsmall" className="text-ui-fg-interactive hover:text-ui-fg-interactive-hover">
        {label}
      </Text>
    </a>
  )
}

export const ApplicationDocumentsSection = ({ application }: { application: BusinessApplication }) => {
  const find = (code: string, side: "front" | "back") =>
    application.documents.find((document) => document.requirement_code === code && document.side === side)

  return (
    <Container className="divide-y p-0">
      <div className="px-6 py-4">
        <Heading level="h2">Documents</Heading>
      </div>
      {application.requirements.length === 0 ? (
        <NoRecords title="No documents" message="There are no documents to display." />
      ) : (
        application.requirements.map((requirement) => (
          <div key={requirement.code} className="flex flex-col gap-y-3 px-6 py-4">
            <div className="flex items-center gap-x-2">
              <Text size="small" weight="plus" leading="compact">
                {requirement.name}
              </Text>
              {!requirement.is_required && (
                <Badge size="2xsmall" color="grey">
                  Optional
                </Badge>
              )}
            </div>
            <div className="flex gap-x-4">
              <DocumentSide applicationId={application.id} label="Front" document={find(requirement.code, "front")} />
              {requirement.needs_back && (
                <DocumentSide applicationId={application.id} label="Back" document={find(requirement.code, "back")} />
              )}
            </div>
          </div>
        ))
      )}
    </Container>
  )
}

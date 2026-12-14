import { ActionMenu, NoRecords } from "@medusajs/dashboard/components"
import { PencilSquare, Plus, Trash } from "@medusajs/icons"
import { Container, Heading, Text, toast, usePrompt } from "@medusajs/ui"
import { useDeleteDocumentRequirement } from "../mutations"
import type { DocumentRegion, DocumentRequirement } from "../types"
import { RequirementBadges } from "./requirement-badges"

export const RegionDocumentsSection = ({ region }: { region: DocumentRegion }) => {
  const prompt = usePrompt()
  const remove = useDeleteDocumentRequirement()

  const onDelete = async (requirement: DocumentRequirement) => {
    const confirmed = await prompt({
      title: `Delete ${requirement.name}?`,
      description: "New applicants no longer upload it.",
      confirmText: "Delete",
      cancelText: "Cancel",
    })
    if (!confirmed) {
      return
    }
    try {
      await remove.mutateAsync(requirement.id)
      toast.success("Document deleted")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn't delete document")
    }
  }

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <Heading level="h2">Documents</Heading>
        <ActionMenu groups={[{ actions: [{ icon: <Plus />, label: "Add", to: "add-document" }] }]} />
      </div>
      {region.requirements.length === 0 ? (
        <NoRecords title="No documents" message="There are no documents to display." />
      ) : (
        region.requirements.map((requirement) => (
          <div key={requirement.id} className="flex items-center justify-between gap-x-4 px-6 py-3">
            <div className="flex flex-col">
              <Text size="small" weight="plus" leading="compact">
                {requirement.name}
              </Text>
              <Text size="small" className="font-mono text-ui-fg-subtle">
                {requirement.code}
              </Text>
            </div>
            <div className="flex items-center gap-x-4">
              <RequirementBadges requirement={requirement} />
              <ActionMenu
                groups={[
                  {
                    actions: [{ icon: <PencilSquare />, label: "Edit", to: `edit-document/${requirement.id}` }],
                  },
                  { actions: [{ icon: <Trash />, label: "Delete", onClick: () => onDelete(requirement) }] },
                ]}
              />
            </div>
          </div>
        ))
      )}
    </Container>
  )
}

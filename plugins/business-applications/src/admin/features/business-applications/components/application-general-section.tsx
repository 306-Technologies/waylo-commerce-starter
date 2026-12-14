import { ActionMenu } from "@medusajs/dashboard/components"
import { CheckCircle, XCircle } from "@medusajs/icons"
import { Container, Heading, Text, toast, usePrompt } from "@medusajs/ui"
import { applicationName } from "../labels"
import { useApproveBusinessApplication } from "../mutations"
import type { BusinessApplication } from "../types"
import { ApplicationStatusBadge } from "./application-status-badge"

export const ApplicationGeneralSection = ({ application }: { application: BusinessApplication }) => {
  const prompt = usePrompt()
  const approve = useApproveBusinessApplication(application.id)
  const name = applicationName(application)

  const onApprove = async () => {
    const confirmed = await prompt({
      title: `Approve ${name}?`,
      description: "This creates their business account, with the applicant as its owner.",
      confirmText: "Approve",
      cancelText: "Cancel",
    })
    if (!confirmed) {
      return
    }
    try {
      await approve.mutateAsync()
      toast.success("Application approved")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn't approve the application")
    }
  }

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-x-3">
          <Heading level="h1">{name}</Heading>
          <ApplicationStatusBadge status={application.status} />
        </div>
        {application.status === "submitted" && (
          <ActionMenu
            groups={[
              { actions: [{ icon: <CheckCircle />, label: "Approve", onClick: onApprove }] },
              { actions: [{ icon: <XCircle />, label: "Reject", to: "reject" }] },
            ]}
          />
        )}
      </div>
      {application.status === "rejected" && application.rejection_reason && (
        <div className="px-6 py-4">
          <Text size="small" weight="plus">
            Reason for rejecting
          </Text>
          <Text size="small" className="text-ui-fg-subtle">
            {application.rejection_reason}
          </Text>
        </div>
      )}
    </Container>
  )
}

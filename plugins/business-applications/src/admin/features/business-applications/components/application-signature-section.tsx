import { SectionRow } from "@medusajs/dashboard/components"
import { Container, Heading, Text } from "@medusajs/ui"
import { formatDateAndTime } from "@waylo-commerce/utils"
import { signatureUrl } from "../labels"
import type { BusinessApplication } from "../types"

export const ApplicationSignatureSection = ({ application }: { application: BusinessApplication }) => {
  const { signature } = application
  return (
    <Container className="divide-y p-0">
      <div className="px-6 py-4">
        <Heading level="h2">Signature</Heading>
      </div>
      {signature ? (
        <>
          <div className="px-6 py-4">
            <img
              src={signatureUrl(application.id)}
              alt={`Signature of ${signature.signer_name}`}
              className="h-20 w-auto max-w-full rounded-md border bg-ui-bg-base object-contain p-2"
            />
          </div>
          <SectionRow title="Signed by" value={signature.signer_name} />
          <SectionRow title="Signed" value={formatDateAndTime(signature.signed_at)} />
          <SectionRow title="IP address" value={signature.signed_ip ?? "-"} />
        </>
      ) : (
        <Text size="small" className="px-6 py-4 text-ui-fg-subtle">
          Not signed yet.
        </Text>
      )}
    </Container>
  )
}

import { HttpTypes } from "@medusajs/types"
import { useState } from "react"
import { startBusinessApplication, updateBusinessApplication } from "@/lib/data/business-applications"
import LocalizedClientLink from "@/modules/common/components/localized-client-link"
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from "@/modules/account/components/account-card"
import type { BusinessApplication } from "@/types/business-application"
import { DetailsForm } from "./details-form"
import { DocumentUpload } from "./document-upload"
import { LocationForm } from "./location-form"
import { SignAndSubmit } from "./sign-and-submit"

const CARD = "flex flex-col gap-4 rounded-3xl bg-card p-6 text-card-foreground"

const Step = ({ number, title, children }: { number: number; title: string; children: React.ReactNode }) => (
  <section className={CARD}>
    <h2 className="text-lg font-semibold">
      {number}. {title}
    </h2>
    {children}
  </section>
)

const locationLabel = (application: BusinessApplication) =>
  [application.country_code.toUpperCase(), application.province_code?.split("-")[1]?.toUpperCase()]
    .filter(Boolean)
    .join(" · ")

export const ApplicationFlow = ({
  initial,
  regions,
}: {
  initial: BusinessApplication | null
  regions: HttpTypes.StoreRegion[]
}) => {
  const [application, setApplication] = useState(initial)
  const [startingOver, setStartingOver] = useState(false)
  const [changingLocation, setChangingLocation] = useState(false)

  if (!application || startingOver) {
    return (
      <section className={CARD}>
        <h2 className="text-lg font-semibold">Where is your business?</h2>
        <p className="text-sm text-muted-foreground">
          The documents we ask for depend on where your business is. Enter your state or province code, for
          example IN for Indiana, if your country has them.
        </p>
        <LocationForm
          regions={regions}
          submitLabel="Start application"
          onSubmit={async (location) => {
            setApplication(await startBusinessApplication(location))
            setStartingOver(false)
          }}
        />
      </section>
    )
  }

  if (application.status === "submitted") {
    return (
      <section className={CARD}>
        <h2 className="text-lg font-semibold">We’re reviewing your application</h2>
        <p className="text-sm text-muted-foreground">
          Thanks for applying. We’ll email you once we’ve checked your documents.
        </p>
      </section>
    )
  }

  if (application.status === "approved") {
    return (
      <section className={CARD}>
        <h2 className="text-lg font-semibold">Your business account is ready</h2>
        <LocalizedClientLink href="/account/company" className={PRIMARY_BUTTON}>
          Go to your company
        </LocalizedClientLink>
      </section>
    )
  }

  if (application.status === "rejected") {
    return (
      <section className={CARD}>
        <h2 className="text-lg font-semibold">We couldn’t approve your application</h2>
        {application.rejection_reason && <p className="text-sm">{application.rejection_reason}</p>}
        <button type="button" className={SECONDARY_BUTTON} onClick={() => setStartingOver(true)}>
          Start a new application
        </button>
      </section>
    )
  }

  const uploaded = (code: string, side: "front" | "back") =>
    application.documents.some((document) => document.requirement_code === code && document.side === side)
  const remaining = application.requirements.filter(
    (requirement) =>
      requirement.is_required &&
      (!uploaded(requirement.code, "front") || (requirement.needs_back && !uploaded(requirement.code, "back")))
  ).length

  return (
    <div className="flex flex-col gap-4">
      <section className={CARD}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm">
            Applying from <span className="font-semibold">{locationLabel(application)}</span>
          </p>
          <button type="button" className={SECONDARY_BUTTON} onClick={() => setChangingLocation(!changingLocation)}>
            {changingLocation ? "Cancel" : "Change"}
          </button>
        </div>
        {changingLocation && (
          <LocationForm
            regions={regions}
            initial={application}
            submitLabel="Save location"
            onSubmit={async (location) => {
              setApplication(
                await updateBusinessApplication({
                  country_code: location.country_code,
                  province_code: location.province_code ?? null,
                })
              )
              setChangingLocation(false)
            }}
          />
        )}
      </section>
      <Step number={1} title="Upload your documents">
        {application.requirements.length === 0 ? (
          <p className="text-sm text-muted-foreground">No documents are needed from your location.</p>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              Take a clear photo of each document, or upload a scan or PDF.
              {remaining > 0 ? ` ${remaining} still to upload.` : " All required documents are uploaded."}
            </p>
            {application.requirements.map((requirement) => (
              <DocumentUpload key={requirement.code} application={application} requirement={requirement} onChange={setApplication} />
            ))}
          </>
        )}
      </Step>
      <Step number={2} title="Check your details">
        <DetailsForm key={application.updated_at} application={application} onChange={setApplication} />
      </Step>
      <Step number={3} title="Sign and submit">
        <SignAndSubmit application={application} onChange={setApplication} />
      </Step>
    </div>
  )
}

import { useId, useState } from "react"
import { removeApplicationDocument, uploadApplicationDocument } from "@/lib/data/business-applications"
import { SMALL_BUTTON } from "@/modules/account/components/account-card"
import type {
  ApplicationDocument,
  ApplicationDocumentRequirement,
  ApplicationDocumentSide,
  BusinessApplication,
} from "@/types/business-application"

const ACCEPT = "image/jpeg,image/png,image/webp,image/heic,application/pdf"

const SideSlot = ({
  requirement,
  side,
  document,
  onChange,
}: {
  requirement: ApplicationDocumentRequirement
  side: ApplicationDocumentSide
  document: ApplicationDocument | undefined
  onChange: (application: BusinessApplication) => void
}) => {
  const id = useId()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const label = side === "front" ? "Front" : "Back"

  const run = async (action: () => Promise<BusinessApplication>) => {
    setBusy(true)
    setError(null)
    try {
      onChange(await action())
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The upload didn't go through. Try again.")
    } finally {
      setBusy(false)
    }
  }

  const upload = (file: File) => {
    const form = new FormData()
    form.append("file", file)
    form.append("requirement_code", requirement.code)
    form.append("side", side)
    return run(() => uploadApplicationDocument(form))
  }

  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-input p-4">
      <span className="text-sm font-semibold">{requirement.needs_back ? label : "Photo or scan"}</span>
      {document ? (
        <span className="truncate text-sm text-muted-foreground">{document.file_name}</span>
      ) : (
        <span className="text-sm text-muted-foreground">Not uploaded yet</span>
      )}
      <div className="flex flex-wrap gap-2">
        <label htmlFor={id} className={SMALL_BUTTON}>
          {busy ? "Uploading…" : document ? "Replace" : "Upload"}
        </label>
        <input
          id={id}
          type="file"
          accept={ACCEPT}
          capture="environment"
          className="sr-only"
          disabled={busy}
          onChange={(event) => {
            const file = event.target.files?.[0]
            event.target.value = ""
            if (file) {
              void upload(file)
            }
          }}
        />
        {document && (
          <button type="button" className={SMALL_BUTTON} disabled={busy} onClick={() => run(() => removeApplicationDocument(document.id))}>
            Remove
          </button>
        )}
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  )
}

export const DocumentUpload = ({
  application,
  requirement,
  onChange,
}: {
  application: BusinessApplication
  requirement: ApplicationDocumentRequirement
  onChange: (application: BusinessApplication) => void
}) => {
  const find = (side: ApplicationDocumentSide) =>
    application.documents.find((document) => document.requirement_code === requirement.code && document.side === side)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline gap-2">
        <h3 className="font-semibold">{requirement.name}</h3>
        {!requirement.is_required && <span className="text-sm text-muted-foreground">Optional</span>}
      </div>
      <div className="grid grid-cols-1 gap-3 small:grid-cols-2">
        <SideSlot requirement={requirement} side="front" document={find("front")} onChange={onChange} />
        {requirement.needs_back && (
          <SideSlot requirement={requirement} side="back" document={find("back")} onChange={onChange} />
        )}
      </div>
    </div>
  )
}

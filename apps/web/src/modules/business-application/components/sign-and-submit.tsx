import { Input } from "@waylo-commerce/ui/components/input"
import { Label } from "@waylo-commerce/ui/components/label"
import { useId, useRef, useState } from "react"
import { signBusinessApplication, submitBusinessApplication } from "@/lib/data/business-applications"
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from "@/modules/account/components/account-card"
import type { BusinessApplication } from "@/types/business-application"
import { SignaturePad, type SignaturePadHandle } from "./signature-pad"

export const SignAndSubmit = ({
  application,
  onChange,
}: {
  application: BusinessApplication
  onChange: (application: BusinessApplication) => void
}) => {
  const id = useId()
  const pad = useRef<SignaturePadHandle>(null)
  const [name, setName] = useState(application.signature?.signer_name ?? "")
  const [busy, setBusy] = useState<"sign" | "submit" | null>(null)
  const [error, setError] = useState<string | null>(null)

  const sign = async () => {
    setError(null)
    const blob = await pad.current?.toBlob()
    if (!blob || pad.current?.isEmpty()) {
      setError("Draw your signature in the box.")
      return
    }
    if (!name.trim()) {
      setError("Type your full name.")
      return
    }
    const form = new FormData()
    form.append("file", new File([blob], "signature.png", { type: "image/png" }))
    form.append("signer_name", name.trim())
    setBusy("sign")
    try {
      onChange(await signBusinessApplication(form))
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Couldn't save your signature. Try again.")
    } finally {
      setBusy(null)
    }
  }

  const submit = async () => {
    setError(null)
    setBusy("submit")
    try {
      onChange(await submitBusinessApplication())
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Couldn't submit. Try again.")
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        By signing, you confirm the documents and details in this application are true and that you can apply for
        this business.
      </p>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-name`}>Full name</Label>
        <Input id={`${id}-name`} value={name} onChange={(event) => setName(event.target.value)} />
      </div>
      <SignaturePad ref={pad} label="Signature" />
      {application.signature && (
        <p className="text-sm text-muted-foreground">
          Signed by {application.signature.signer_name}. Sign again to replace it.
        </p>
      )}
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={SECONDARY_BUTTON} disabled={busy !== null} onClick={sign}>
          {busy === "sign" ? "Saving…" : "Save signature"}
        </button>
        <button type="button" className={PRIMARY_BUTTON} disabled={busy !== null || !application.signature} onClick={submit}>
          {busy === "submit" ? "Submitting…" : "Submit application"}
        </button>
      </div>
    </div>
  )
}

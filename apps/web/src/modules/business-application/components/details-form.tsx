import { Input } from "@waylo-commerce/ui/components/input"
import { Label } from "@waylo-commerce/ui/components/label"
import { type FormEvent, useId, useState } from "react"
import { updateBusinessApplication } from "@/lib/data/business-applications"
import { PRIMARY_BUTTON } from "@/modules/account/components/account-card"
import type { BusinessApplication, BusinessApplicationFields } from "@/types/business-application"

type FieldKey = keyof BusinessApplicationFields

const FIELDS: { key: FieldKey; label: string; required?: boolean; type?: string }[] = [
  { key: "company_name", label: "Company name", required: true },
  { key: "tax_id", label: "Tax ID" },
  { key: "license_number", label: "License number" },
  { key: "license_expires_on", label: "License expiry", type: "date" },
  { key: "contact_first_name", label: "First name", required: true },
  { key: "contact_last_name", label: "Last name", required: true },
  { key: "phone", label: "Phone", type: "tel" },
  { key: "address_1", label: "Address", required: true },
  { key: "address_2", label: "Address line 2" },
  { key: "city", label: "City", required: true },
  { key: "province", label: "State or province" },
  { key: "postal_code", label: "Postal code", required: true },
]

export const DetailsForm = ({
  application,
  onChange,
}: {
  application: BusinessApplication
  onChange: (application: BusinessApplication) => void
}) => {
  const id = useId()
  const [values, setValues] = useState<BusinessApplicationFields>(application.fields)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setMessage(null)
    try {
      onChange(await updateBusinessApplication({ fields: values }))
      setMessage({ ok: true, text: "Details saved." })
    } catch (caught) {
      setMessage({ ok: false, text: caught instanceof Error ? caught.message : "Couldn't save. Try again." })
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        We filled in what we could read from your documents. Check each field and correct anything that’s wrong.
      </p>
      <div className="grid grid-cols-1 gap-4 small:grid-cols-2">
        {FIELDS.map((field) => (
          <div key={field.key} className="flex flex-col gap-1.5">
            <Label htmlFor={`${id}-${field.key}`}>
              {field.label}
              {!field.required && " (optional)"}
            </Label>
            <Input
              id={`${id}-${field.key}`}
              type={field.type ?? "text"}
              value={values[field.key] ?? ""}
              onChange={(event) => setValues({ ...values, [field.key]: event.target.value })}
            />
          </div>
        ))}
      </div>
      {message && <p className={message.ok ? "text-sm text-muted-foreground" : "text-sm text-destructive"}>{message.text}</p>}
      <button type="submit" className={PRIMARY_BUTTON} disabled={busy}>
        {busy ? "Saving…" : "Save details"}
      </button>
    </form>
  )
}

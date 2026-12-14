import { Input } from "@waylo-commerce/ui/components/input"
import { Label } from "@waylo-commerce/ui/components/label"
import { HttpTypes } from "@medusajs/types"
import { type FormEvent, useId, useMemo, useState } from "react"
import NativeSelect from "@/modules/common/components/native-select"
import { PRIMARY_BUTTON } from "@/modules/account/components/account-card"

export type Location = { country_code: string; province_code?: string }

// The state is the part after the country in its ISO code: IN for Indiana (us-in).
export const toProvinceCode = (countryCode: string, state: string): string | undefined => {
  const code = state.trim().toLowerCase().replace(new RegExp(`^${countryCode}-`), "")
  return code ? `${countryCode}-${code}` : undefined
}

export const LocationForm = ({
  regions,
  initial,
  submitLabel,
  onSubmit,
}: {
  regions: HttpTypes.StoreRegion[]
  initial?: { country_code: string; province_code: string | null }
  submitLabel: string
  onSubmit: (location: Location) => Promise<void>
}) => {
  const id = useId()
  const countries = useMemo(
    () =>
      regions
        .flatMap((region) => region.countries ?? [])
        .filter((country) => country.iso_2)
        .sort((a, b) => (a.display_name ?? "").localeCompare(b.display_name ?? "")),
    [regions]
  )
  const [country, setCountry] = useState(initial?.country_code ?? countries[0]?.iso_2 ?? "")
  const [state, setState] = useState(initial?.province_code?.split("-")[1]?.toUpperCase() ?? "")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await onSubmit({ country_code: country, province_code: toProvinceCode(country, state) })
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong. Try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 small:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-country`}>Country</Label>
          <NativeSelect id={`${id}-country`} value={country} onChange={(event) => setCountry(event.target.value)} required>
            {countries.map((option) => (
              <option key={option.iso_2} value={option.iso_2 ?? ""}>
                {option.display_name}
              </option>
            ))}
          </NativeSelect>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${id}-state`}>State or province code (optional)</Label>
          <Input
            id={`${id}-state`}
            value={state}
            maxLength={3}
            placeholder="IN"
            onChange={(event) => setState(event.target.value.toUpperCase())}
          />
        </div>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <button type="submit" className={PRIMARY_BUTTON} disabled={busy || !country}>
        {submitLabel}
      </button>
    </form>
  )
}

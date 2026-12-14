export type StoreCurrency = { code: string; is_default: boolean }

export type RegionCurrency = { currency_code: string; countries: string[] }

// The tax region's country decides the currency, so a US tax region starts on USD even when
// the store lists CAD first; otherwise the store's default.
export function pickDefaultCurrency(
  countryCode: string | null,
  regions: RegionCurrency[],
  store: StoreCurrency[]
): string {
  const supported = new Set(store.map((currency) => currency.code))
  const country = countryCode?.toLowerCase()
  const regional = country
    ? regions.find((region) => region.countries.includes(country) && supported.has(region.currency_code))
    : undefined
  return regional?.currency_code ?? store.find((currency) => currency.is_default)?.code ?? store[0]?.code ?? ""
}

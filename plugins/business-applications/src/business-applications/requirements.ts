export type RequirementFields = {
  code: string
  name: string
  needs_back: boolean
  is_required: boolean
}

export const normalizeCountryCode = (code: string): string => code.trim().toLowerCase()

export const normalizeProvinceCode = (code: string): string => code.trim().toLowerCase()

// A state or province's requirement replaces its country's with the same code; any other code is added.
export function mergeRequirements(
  country: RequirementFields[],
  province: RequirementFields[]
): RequirementFields[] {
  const byCode = new Map(country.map((requirement) => [requirement.code, requirement]))
  for (const requirement of province) {
    byCode.set(requirement.code, requirement)
  }
  return [...byCode.values()]
    .map(({ code, name, needs_back, is_required }) => ({ code, name, needs_back, is_required }))
    .sort((a, b) => Number(b.is_required) - Number(a.is_required) || a.name.localeCompare(b.name))
}

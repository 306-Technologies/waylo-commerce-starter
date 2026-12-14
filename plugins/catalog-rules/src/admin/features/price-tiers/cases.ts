const WHOLE = /^\d+$/

/** A quantity field's units as cases, or "" when it isn't a whole number of cases. */
export const unitsToCases = (units: string, caseSize: number): string =>
  WHOLE.test(units.trim()) && Number(units) % caseSize === 0 ? String(Number(units) / caseSize) : ""

/** Cases typed into a quantity field, as the units the form keeps. Anything else is kept so validation reports it. */
export const casesToUnits = (cases: string, caseSize: number): string =>
  WHOLE.test(cases.trim()) ? String(Number(cases) * caseSize) : cases

/** Whether every saved quantity is a whole number of cases, so the form can open in cases. */
export const fitsCases = (quantities: string[], caseSize: number): boolean =>
  quantities.every((units) => units.trim() === "" || unitsToCases(units, caseSize) !== "")

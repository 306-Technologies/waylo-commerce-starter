const CODE = /^[a-z][a-z0-9_]{0,63}$/

// The stable `code` a refusal carries (`net_terms_required`, `spending_limit_exceeded`, `approval_required`), or the
// fallback when it has none. Messages are never stored: they can carry amounts and names.
export function reasonCode(error: unknown, fallback: string): string {
  if (typeof error === "object" && error !== null && "code" in error && typeof error.code === "string") {
    return CODE.test(error.code) ? error.code : fallback
  }
  return fallback
}

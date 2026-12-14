// The storefront page that accepts invites. STOREFRONT_URL wins; otherwise the first STORE_CORS origin.
export function inviteAcceptUrl(env: Readonly<Record<string, string | undefined>>, token: string): string | null {
  const base = env.STOREFRONT_URL?.trim() || env.STORE_CORS?.split(",")[0]?.trim()
  if (!base) {
    return null
  }
  const url = new URL("/invite", base)
  url.searchParams.set("token", token)
  return url.toString()
}

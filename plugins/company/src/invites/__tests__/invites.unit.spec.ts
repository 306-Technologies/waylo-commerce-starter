import { inviteAcceptUrl } from "../accept-url"
import { inviteExpiry, inviteStatus, normalizeEmail } from "../invite-status"
import { createInviteToken, hashInviteToken } from "../token"

const now = new Date("2026-12-12T10:00:00.000Z")
const later = new Date("2026-12-13T10:00:00.000Z")

describe("invite tokens", () => {
  it("returns a random token and stores only its hash", () => {
    const first = createInviteToken()
    const second = createInviteToken()
    expect(first.token).not.toBe(second.token)
    expect(first.token_hash).toBe(hashInviteToken(first.token))
    expect(first.token_hash).not.toContain(first.token)
    expect(first.token).toMatch(/^[A-Za-z0-9_-]{43}$/)
  })
})

describe("inviteStatus", () => {
  it("is accepted, then revoked, then expired, else pending", () => {
    expect(inviteStatus({ expires_at: later, accepted_at: now, revoked_at: now }, now)).toBe("accepted")
    expect(inviteStatus({ expires_at: later, accepted_at: null, revoked_at: now }, now)).toBe("revoked")
    expect(inviteStatus({ expires_at: now, accepted_at: null, revoked_at: null }, now)).toBe("expired")
    expect(inviteStatus({ expires_at: later.toISOString(), accepted_at: null, revoked_at: null }, now)).toBe("pending")
  })
})

describe("inviteExpiry and normalizeEmail", () => {
  it("adds the TTL in hours and compares emails in lower case", () => {
    expect(inviteExpiry(168, now).toISOString()).toBe("2026-12-19T10:00:00.000Z")
    expect(normalizeEmail("  Sam@Northwind.Example ")).toBe("sam@northwind.example")
  })
})

describe("inviteAcceptUrl", () => {
  it("links to /invite on STOREFRONT_URL, else the first STORE_CORS origin", () => {
    expect(inviteAcceptUrl({ STOREFRONT_URL: "https://shop.example" }, "abc")).toBe("https://shop.example/invite?token=abc")
    expect(inviteAcceptUrl({ STORE_CORS: "http://localhost:8000,https://docs.example" }, "a b")).toBe(
      "http://localhost:8000/invite?token=a+b"
    )
    expect(inviteAcceptUrl({}, "abc")).toBeNull()
  })
})

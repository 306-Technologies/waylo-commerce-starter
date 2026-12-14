import { hasNotificationChannel } from "../notification-channel"

const withProviders = (providers: unknown) => ({
  notification: { resolve: "@medusajs/medusa/notification", options: { providers } },
})

describe("hasNotificationChannel", () => {
  it("finds a provider for the channel", () => {
    const modules = withProviders([
      { resolve: "./local", id: "local", options: { channels: ["feed"] } },
      { resolve: "./mailer", id: "mailer", options: { channels: ["email"] } },
    ])
    expect(hasNotificationChannel(modules, "email")).toBe(true)
  })

  it("is false without the module, providers or the channel", () => {
    expect(hasNotificationChannel(undefined, "email")).toBe(false)
    expect(hasNotificationChannel({}, "email")).toBe(false)
    expect(hasNotificationChannel({ notification: true }, "email")).toBe(false)
    expect(hasNotificationChannel(withProviders([{ id: "local", options: { channels: ["feed"] } }]), "email")).toBe(
      false
    )
    expect(hasNotificationChannel(withProviders("nope"), "email")).toBe(false)
  })
})

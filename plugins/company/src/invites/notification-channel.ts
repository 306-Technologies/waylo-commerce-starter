import { Modules } from "@medusajs/framework/utils"

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)

// Whether the notification module has a provider for the channel in medusa-config. The module has no API to ask, and
// sending without one stores a failed notification each time.
export function hasNotificationChannel(modules: unknown, channel: string): boolean {
  if (!isRecord(modules)) {
    return false
  }
  const notification = modules[Modules.NOTIFICATION]
  const options = isRecord(notification) ? notification.options : undefined
  const providers = isRecord(options) && Array.isArray(options.providers) ? options.providers : []
  return providers.some((provider: unknown) => {
    const providerOptions = isRecord(provider) ? provider.options : undefined
    const channels = isRecord(providerOptions) ? providerOptions.channels : undefined
    return Array.isArray(channels) && channels.includes(channel)
  })
}

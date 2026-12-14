import { connect } from "node:net"

const DEFAULT_PORTS = { postgres: 5432, postgresql: 5432, redis: 6379, rediss: 6379, http: 80, https: 443 }

// Host and port a service URL points at, for a reachability check. Null when it isn't a URL.
export function hostPort(value) {
  let url
  try {
    url = new URL(value)
  } catch {
    return null
  }
  const protocol = url.protocol.replace(/:$/, "")
  const port = url.port ? Number(url.port) : DEFAULT_PORTS[protocol]
  if (!url.hostname || !port) return null
  return { host: url.hostname.replace(/^\[|\]$/g, ""), port }
}

export function reachable({ host, port }, timeoutMs = 3000) {
  return new Promise((resolve) => {
    const socket = connect({ host, port })
    const done = (open) => {
      socket.destroy()
      resolve(open)
    }
    socket.once("connect", () => done(true))
    socket.once("error", () => done(false))
    socket.setTimeout(timeoutMs, () => done(false))
  })
}

// Null when every check passed, else a message saying what's wrong and where.
export async function unreachableService(name, value) {
  const target = hostPort(value)
  if (!target) return `${name} isn't a valid URL: ${value}`
  return (await reachable(target)) ? null : `Can't reach ${name} at ${target.host}:${target.port}. Is it running?`
}

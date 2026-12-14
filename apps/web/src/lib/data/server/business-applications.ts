import "@tanstack/react-start/server-only"

import { sdk } from "@/lib/config"
import { getAuthHeaders } from "@/lib/data/server/cookies"
import medusaError from "@/lib/util/medusa-error"
import type { BusinessApplication, BusinessApplicationFields } from "@/types/business-application"

type ApplicationResponse = { business_application: BusinessApplication }

const ME = "/store/business-applications/me"

export async function retrieveBusinessApplication(): Promise<BusinessApplication | null> {
  return sdk.client
    .fetch<ApplicationResponse>(ME, { method: "GET", headers: await getAuthHeaders() })
    .then(({ business_application }) => business_application)
    .catch(() => null)
}

const send = async (path: string, init: { method: "POST" | "DELETE"; body?: object | FormData }) => {
  const multipart = init.body instanceof FormData
  const { business_application } = await sdk.client
    .fetch<ApplicationResponse>(path, {
      method: init.method,
      // `null` lets the browser-style multipart boundary through instead of the SDK's JSON default.
      headers: { ...(await getAuthHeaders()), ...(multipart ? { "content-type": null } : {}) },
      body: init.body,
    })
    .catch(medusaError)
  return business_application
}

export const startBusinessApplication = (location: { country_code: string; province_code?: string }) =>
  send("/store/business-applications", { method: "POST", body: location })

export const updateBusinessApplication = (changes: {
  country_code?: string
  province_code?: string | null
  fields?: BusinessApplicationFields
}) => send(ME, { method: "POST", body: changes })

export const uploadApplicationDocument = (form: FormData) => send(`${ME}/documents`, { method: "POST", body: form })

export const removeApplicationDocument = (id: string) =>
  send(`${ME}/documents/${encodeURIComponent(id)}`, { method: "DELETE" })

export const signBusinessApplication = (form: FormData) => send(`${ME}/signature`, { method: "POST", body: form })

export const submitBusinessApplication = () => send(`${ME}/submit`, { method: "POST" })

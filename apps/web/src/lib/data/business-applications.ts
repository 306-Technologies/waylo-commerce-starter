import * as applications from "@/lib/data/server/business-applications"
import type { BusinessApplicationFields } from "@/types/business-application"
import { createServerFn } from "@tanstack/react-start"

const formData = (data: unknown) => {
  if (!(data instanceof FormData)) {
    throw new Error("Expected form data")
  }
  return data
}

const retrieveFn = createServerFn({ method: "GET", strict: { output: false } }).handler(() =>
  applications.retrieveBusinessApplication()
)

const startFn = createServerFn({ method: "POST", strict: { output: false } })
  .validator((data: { country_code: string; province_code?: string }) => data)
  .handler(({ data }) => applications.startBusinessApplication(data))

const updateFn = createServerFn({ method: "POST", strict: { output: false } })
  .validator(
    (data: { country_code?: string; province_code?: string | null; fields?: BusinessApplicationFields }) => data
  )
  .handler(({ data }) => applications.updateBusinessApplication(data))

const uploadFn = createServerFn({ method: "POST", strict: { output: false } })
  .validator(formData)
  .handler(({ data }) => applications.uploadApplicationDocument(data))

const removeFn = createServerFn({ method: "POST", strict: { output: false } })
  .validator((id: string) => id)
  .handler(({ data }) => applications.removeApplicationDocument(data))

const signFn = createServerFn({ method: "POST", strict: { output: false } })
  .validator(formData)
  .handler(({ data }) => applications.signBusinessApplication(data))

const submitFn = createServerFn({ method: "POST", strict: { output: false } }).handler(() =>
  applications.submitBusinessApplication()
)

export const retrieveBusinessApplication = () => retrieveFn()
export const startBusinessApplication = (data: { country_code: string; province_code?: string }) => startFn({ data })
export const updateBusinessApplication = (data: {
  country_code?: string
  province_code?: string | null
  fields?: BusinessApplicationFields
}) => updateFn({ data })
export const uploadApplicationDocument = (data: FormData) => uploadFn({ data })
export const removeApplicationDocument = (id: string) => removeFn({ data: id })
export const signBusinessApplication = (data: FormData) => signFn({ data })
export const submitBusinessApplication = () => submitFn()

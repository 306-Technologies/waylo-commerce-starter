import { z } from "@medusajs/framework/zod"

// The text parts of the multipart uploads; the file itself is read by the upload middleware.
export const StoreUploadApplicationDocumentSchema = z.strictObject({
  requirement_code: z.string().min(1).max(60),
  side: z.enum(["front", "back"]),
})

export type StoreUploadApplicationDocument = z.infer<typeof StoreUploadApplicationDocumentSchema>

export const StoreSignBusinessApplicationSchema = z.strictObject({
  signer_name: z.string().trim().min(1).max(200),
})

export type StoreSignBusinessApplication = z.infer<typeof StoreSignBusinessApplicationSchema>

import type { MedusaResponse } from "@medusajs/framework/http"
import type { PrivateFile } from "../projections/business-application"

export function sendPrivateFile(res: MedusaResponse, file: PrivateFile): void {
  const filename = file.file_name.replace(/[^A-Za-z0-9._-]/g, "_")
  res.set({
    "Content-Type": file.mime_type,
    "Content-Disposition": `inline; filename="${filename}"`,
    "Content-Length": String(file.content.length),
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
  })
  res.status(200).send(file.content)
}

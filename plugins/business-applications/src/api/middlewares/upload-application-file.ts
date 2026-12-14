import type { MedusaNextFunction, MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import multer from "multer"
import { MAX_DOCUMENT_BYTES, MAX_SIGNATURE_BYTES } from "../../business-applications/uploads"

const single = (maxBytes: number, tooLarge: string) => {
  // bodyParser is off for these routes, so these limits are the only ones on the request body.
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxBytes, files: 1, fields: 3, fieldSize: 1024, parts: 4, headerPairs: 50 },
  }).single("file")

  return (req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction): void => {
    upload(req, res, (error: unknown) => {
      if (!error && req.file) {
        next()
        return
      }
      const isTooLarge = error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE"
      next(new MedusaError(MedusaError.Types.INVALID_DATA, isTooLarge ? tooLarge : "Attach the image as the file field"))
    })
  }
}

export const uploadApplicationDocument = single(MAX_DOCUMENT_BYTES, "The file is larger than 10 MB")
export const uploadApplicationSignature = single(MAX_SIGNATURE_BYTES, "The signature is larger than 1 MB")

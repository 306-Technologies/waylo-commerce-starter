import type { IFileModuleService } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"

export type PrivateFileInput = { file_name: string; mime_type: string; content_base64: string }

// Private: applicants' documents and signatures are only served through routes that check who is asking.
export const storeBusinessApplicationFileStep = createStep(
  "store-business-application-file",
  async (input: PrivateFileInput, { container }) => {
    const file = await container.resolve<IFileModuleService>(Modules.FILE).createFiles({
      filename: input.file_name,
      mimeType: input.mime_type,
      content: input.content_base64,
      access: "private",
    })
    return new StepResponse({ file_id: file.id }, file.id)
  },
  async (fileId, { container }) => {
    if (!fileId) {
      return
    }
    await container.resolve<IFileModuleService>(Modules.FILE).deleteFiles(fileId)
  }
)

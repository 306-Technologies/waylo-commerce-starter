import type { IFileModuleService } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"

// Last step only: a deleted file can't be brought back.
export const deleteBusinessApplicationFilesStep = createStep(
  "delete-business-application-files",
  async (fileIds: string[], { container }) => {
    if (fileIds.length) {
      await container.resolve<IFileModuleService>(Modules.FILE).deleteFiles(fileIds)
    }
    return new StepResponse(undefined)
  }
)

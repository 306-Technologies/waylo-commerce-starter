import { Badge } from "@medusajs/ui"
import type { DocumentRequirement } from "../types"

export const RequirementBadges = ({ requirement }: { requirement: DocumentRequirement }) => (
  <div className="flex items-center gap-x-2">
    {requirement.needs_back && (
      <Badge size="2xsmall" color="grey">
        Front and back
      </Badge>
    )}
    <Badge size="2xsmall" color={requirement.is_required ? "blue" : "grey"}>
      {requirement.is_required ? "Required" : "Optional"}
    </Badge>
  </div>
)

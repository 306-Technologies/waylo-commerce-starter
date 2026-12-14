import type {
  AuthenticatedMedusaRequest,
  MedusaNextFunction,
  MedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"
import { getCompanyMembership } from "@waylo-commerce/company/membership"
import { assertCanSchedule } from "../../order-schedules/access"

function isAuthenticated(req: MedusaRequest): req is AuthenticatedMedusaRequest {
  return "auth_context" in req && Boolean(req.auth_context)
}

// Early rejection for routes that start orders. The workflow steps run the same check again.
export async function requireShopForCompanyMembers(req: MedusaRequest, _res: MedusaResponse, next: MedusaNextFunction) {
  try {
    if (!isAuthenticated(req) || req.auth_context.actor_type !== "customer" || !req.auth_context.actor_id) {
      throw new MedusaError(MedusaError.Types.UNAUTHORIZED, "Unauthorized")
    }
    assertCanSchedule(await getCompanyMembership(req.scope, req.auth_context.actor_id))
    next()
  } catch (error) {
    next(error)
  }
}

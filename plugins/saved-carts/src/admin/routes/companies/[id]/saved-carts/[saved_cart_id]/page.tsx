import { LayoutComposer } from "@medusajs/dashboard/components"
import { Container, Text } from "@medusajs/ui"
import { type LoaderFunctionArgs, useParams } from "react-router-dom"
import { type CompanySavedCartResponse, companySavedCartsApi } from "../../../../../features/company-saved-carts/api"
import { SavedCartGeneralSection } from "../../../../../features/company-saved-carts/components/saved-cart-general-section"
import { SavedCartOwnerSection } from "../../../../../features/company-saved-carts/components/saved-cart-owner-section"
import { SavedCartSummarySection } from "../../../../../features/company-saved-carts/components/saved-cart-summary-section"
import { useCompanySavedCart } from "../../../../../features/company-saved-carts/queries"

// Nested under the company page's path, so the breadcrumb reads Companies → <company> → <cart>.
export const loader = async ({ params }: LoaderFunctionArgs): Promise<CompanySavedCartResponse> => {
  if (!params.id || !params.saved_cart_id) {
    throw new Error("Saved cart ID is missing")
  }
  return companySavedCartsApi.retrieve(params.id, params.saved_cart_id)
}

export const handle = {
  breadcrumb: ({ data }: { data?: CompanySavedCartResponse }) => data?.saved_cart.name,
}

const SavedCartPage = () => {
  const { id = "", saved_cart_id: savedCartId = "" } = useParams()
  const { data, isLoading, isError } = useCompanySavedCart(id, savedCartId)

  if (isLoading) {
    return (
      <Container className="px-6 py-4">
        <Text size="small" className="text-ui-fg-subtle">
          Loading…
        </Text>
      </Container>
    )
  }

  if (isError || !data) {
    return (
      <Container className="px-6 py-4">
        <Text size="small" className="text-ui-fg-error">
          Couldn't load saved cart.
        </Text>
      </Container>
    )
  }

  const savedCart = data.saved_cart

  return (
    <LayoutComposer
      widgetsZonePrefix="saved_cart.details"
      preferredLayoutId="core:two-column"
      data={savedCart}
      sections={{
        main: (
          <>
            <LayoutComposer.Entry id="SavedCartGeneralSection">
              <SavedCartGeneralSection savedCart={savedCart} />
            </LayoutComposer.Entry>
            <LayoutComposer.Entry id="SavedCartSummarySection">
              <SavedCartSummarySection savedCart={savedCart} />
            </LayoutComposer.Entry>
          </>
        ),
        side: (
          <LayoutComposer.Entry id="SavedCartOwnerSection">
            <SavedCartOwnerSection savedCart={savedCart} />
          </LayoutComposer.Entry>
        ),
      }}
    />
  )
}

export default SavedCartPage

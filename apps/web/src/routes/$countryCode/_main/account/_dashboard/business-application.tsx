import { Heading } from "@waylo-commerce/ui/components/heading"
import { Text } from "@waylo-commerce/ui/components/text"
import { createFileRoute, notFound, redirect } from "@tanstack/react-router"
import { retrieveBusinessApplication } from "@/lib/data/business-applications"
import { retrieveCustomer } from "@/lib/data/customer"
import { listRegions } from "@/lib/data/regions"
import { FEATURES } from "@/lib/features"
import AccountSpinner from "@/modules/account/components/account-spinner"
import { ApplicationFlow } from "@/modules/business-application/components/application-flow"

export const Route = createFileRoute("/$countryCode/_main/account/_dashboard/business-application")({
  beforeLoad: () => {
    if (!FEATURES.businessApplications) {
      throw notFound()
    }
  },
  loader: async ({ params }) => {
    const customer = await retrieveCustomer().catch(() => null)
    if (customer?.employee) {
      throw redirect({ href: `/${params.countryCode}/account/company` })
    }
    const [application, regions] = await Promise.all([retrieveBusinessApplication(), listRegions()])
    return { application, regions: regions ?? [] }
  },
  head: () => ({
    meta: [
      { title: "Business account" },
      { name: "description", content: "Apply for a business account." },
    ],
  }),
  pendingComponent: AccountSpinner,
  component: BusinessApplicationPage,
})

function BusinessApplicationPage() {
  const { application, regions } = Route.useLoaderData()
  return (
    <div className="flex w-full flex-col gap-y-4">
      <Heading>Business account</Heading>
      <Text className="text-muted-foreground">
        Apply for a business account by uploading your business documents. We’ll review them and set up your account.
      </Text>
      <ApplicationFlow initial={application} regions={regions} />
    </div>
  )
}

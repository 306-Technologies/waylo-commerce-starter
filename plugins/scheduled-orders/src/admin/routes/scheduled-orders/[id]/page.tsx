import { LayoutComposer } from "@medusajs/dashboard/components"
import { Container, Text } from "@medusajs/ui"
import { useParams } from "react-router-dom"
import type { LoaderFunctionArgs } from "react-router-dom"
import { orderSchedulesApi } from "../../../features/order-schedules/api"
import { ScheduleCustomerSection } from "../../../features/order-schedules/components/schedule-customer-section"
import { ScheduleGeneralSection } from "../../../features/order-schedules/components/schedule-general-section"
import { ScheduleItemsSection } from "../../../features/order-schedules/components/schedule-items-section"
import { ScheduleRunsSection } from "../../../features/order-schedules/components/schedule-runs-section"
import { useOrderSchedule } from "../../../features/order-schedules/queries"
import type { OrderScheduleResponse } from "../../../features/order-schedules/types"

export const loader = async ({ params }: LoaderFunctionArgs): Promise<OrderScheduleResponse> => {
  if (!params.id) {
    throw new Error("Scheduled order ID is missing")
  }
  return orderSchedulesApi.retrieve(params.id)
}

export const handle = {
  breadcrumb: ({ data }: { data?: OrderScheduleResponse }) => data?.order_schedule.name,
}

const ScheduledOrderPage = () => {
  const { id = "" } = useParams()
  const { data, isLoading, isError } = useOrderSchedule(id)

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
          Couldn't load scheduled order.
        </Text>
      </Container>
    )
  }

  const schedule = data.order_schedule

  return (
    <LayoutComposer
      widgetsZonePrefix="order_schedule.details"
      preferredLayoutId="core:two-column"
      data={schedule}
      sections={{
        main: (
          <>
            <LayoutComposer.Entry id="OrderScheduleGeneralSection">
              <ScheduleGeneralSection schedule={schedule} />
            </LayoutComposer.Entry>
            <LayoutComposer.Entry id="OrderScheduleItemsSection">
              <ScheduleItemsSection schedule={schedule} />
            </LayoutComposer.Entry>
            <LayoutComposer.Entry id="OrderScheduleRunsSection">
              <ScheduleRunsSection scheduleId={schedule.id} />
            </LayoutComposer.Entry>
          </>
        ),
        side: (
          <LayoutComposer.Entry id="OrderScheduleCustomerSection">
            <ScheduleCustomerSection schedule={schedule} />
          </LayoutComposer.Entry>
        ),
      }}
    />
  )
}

export default ScheduledOrderPage

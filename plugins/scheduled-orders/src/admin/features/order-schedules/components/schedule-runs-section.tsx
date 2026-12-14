import { NoRecords } from "@medusajs/dashboard/components"
import { Button, Container, Heading, Text } from "@medusajs/ui"
import { formatDateAndTime } from "@waylo-commerce/utils"
import { useState } from "react"
import { Link } from "react-router-dom"
import { RUNS_PAGE_SIZE, useOrderScheduleRuns } from "../queries"
import { RunStatusBadge } from "./schedule-status-badge"

export const ScheduleRunsSection = ({ scheduleId }: { scheduleId: string }) => {
  const [offset, setOffset] = useState(0)
  const runs = useOrderScheduleRuns(scheduleId, offset)
  const count = runs.data?.count ?? 0

  return (
    <Container className="divide-y p-0">
      <div className="px-6 py-4">
        <Heading level="h2">Runs</Heading>
      </div>
      {runs.isError && (
        <Text size="small" className="text-ui-fg-error px-6 py-4">
          Couldn't load runs.
        </Text>
      )}
      {runs.data && !runs.data.runs.length && (
        <NoRecords title="No runs yet" message="Each date the schedule runs is listed here." />
      )}
      {runs.data?.runs.map((run) => (
        <div key={run.id} className="flex items-center justify-between gap-x-4 px-6 py-4">
          <div className="flex flex-col gap-y-1">
            <Text size="small" weight="plus">
              {formatDateAndTime(run.scheduled_for)}
            </Text>
            {run.reason_code && (
              <Text size="small" className="text-ui-fg-subtle">
                {run.reason_code.replace(/_/g, " ")}
              </Text>
            )}
          </div>
          <div className="flex items-center gap-x-3">
            {run.order_id && (
              <Link to={`/orders/${run.order_id}`} className="text-ui-fg-interactive txt-compact-small">
                View order
              </Link>
            )}
            <RunStatusBadge status={run.status} />
          </div>
        </div>
      ))}
      {count > RUNS_PAGE_SIZE && (
        <div className="flex items-center justify-end gap-x-2 px-6 py-4">
          <Button
            size="small"
            variant="secondary"
            disabled={offset === 0}
            onClick={() => setOffset(Math.max(0, offset - RUNS_PAGE_SIZE))}
          >
            Newer
          </Button>
          <Button
            size="small"
            variant="secondary"
            disabled={offset + RUNS_PAGE_SIZE >= count}
            onClick={() => setOffset(offset + RUNS_PAGE_SIZE)}
          >
            Older
          </Button>
        </div>
      )}
    </Container>
  )
}

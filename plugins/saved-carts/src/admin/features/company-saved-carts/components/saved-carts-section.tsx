import { NoRecords } from "@medusajs/dashboard/components"
import { Container, Table, Text } from "@medusajs/ui"
import { PageHeader, PersonCell } from "@waylo-commerce/admin-ui"
import { formatDateAndTime } from "@waylo-commerce/utils"
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useCompanySavedCarts } from "../queries"
import { SavedCartStatusBadge } from "./saved-cart-status-badge"

const PAGE_SIZE = 10

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`

/** The company's saved carts, on the company page under Employees. */
export const SavedCartsSection = ({ companyId }: { companyId: string }) => {
  const [pageIndex, setPageIndex] = useState(0)
  const navigate = useNavigate()
  const { data, isLoading, isError } = useCompanySavedCarts(companyId, {
    limit: PAGE_SIZE,
    offset: pageIndex * PAGE_SIZE,
  })

  const savedCarts = data?.saved_carts ?? []
  const count = data?.count ?? 0
  const pageCount = Math.max(1, Math.ceil(count / PAGE_SIZE))

  return (
    <Container className="divide-y p-0 overflow-hidden">
      <PageHeader size="small" title="Saved carts" />
      {isError && (
        <Text size="small" className="text-ui-fg-error px-6 py-4">
          Couldn't load saved carts.
        </Text>
      )}
      {!isLoading && !isError && !savedCarts.length && (
        <NoRecords title="No saved carts" message="There are no saved carts to display." />
      )}
      {savedCarts.length > 0 && (
        <>
          <Table>
            <Table.Header>
              <Table.Row>
                <Table.HeaderCell>Name</Table.HeaderCell>
                <Table.HeaderCell>Saved by</Table.HeaderCell>
                <Table.HeaderCell>Items</Table.HeaderCell>
                <Table.HeaderCell>Visibility</Table.HeaderCell>
                <Table.HeaderCell>Updated</Table.HeaderCell>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {savedCarts.map((savedCart) => {
                const to = `/companies/${companyId}/saved-carts/${savedCart.id}`
                return (
                  <Table.Row key={savedCart.id} className="cursor-pointer" onClick={() => navigate(to)}>
                    <Table.Cell>
                      {/* A real link, so the cart opens from the keyboard and in a new tab. */}
                      <Link
                        to={to}
                        onClick={(event) => event.stopPropagation()}
                        className="text-ui-fg-interactive hover:text-ui-fg-interactive-hover"
                      >
                        {savedCart.name}
                      </Link>
                    </Table.Cell>
                    <Table.Cell>
                      <PersonCell
                        person={{
                          first_name: savedCart.owner.first_name,
                          last_name: savedCart.owner.last_name,
                          email: savedCart.owner.email,
                        }}
                      />
                    </Table.Cell>
                    <Table.Cell>
                      {plural(savedCart.item_count, "item")}
                      <span className="text-ui-fg-subtle"> · {plural(savedCart.line_count, "line")}</span>
                    </Table.Cell>
                    <Table.Cell>
                      <SavedCartStatusBadge savedCart={savedCart} />
                    </Table.Cell>
                    <Table.Cell>{formatDateAndTime(savedCart.updated_at)}</Table.Cell>
                  </Table.Row>
                )
              })}
            </Table.Body>
          </Table>
          {count > PAGE_SIZE && (
            <Table.Pagination
              count={count}
              pageSize={PAGE_SIZE}
              pageIndex={pageIndex}
              pageCount={pageCount}
              canPreviousPage={pageIndex > 0}
              canNextPage={pageIndex < pageCount - 1}
              previousPage={() => setPageIndex((index) => Math.max(0, index - 1))}
              nextPage={() => setPageIndex((index) => Math.min(pageCount - 1, index + 1))}
            />
          )}
        </>
      )}
    </Container>
  )
}

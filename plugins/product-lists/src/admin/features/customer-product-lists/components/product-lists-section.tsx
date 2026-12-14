import { NoRecords } from "@medusajs/dashboard/components"
import { Button, Container, Heading, Text } from "@medusajs/ui"
import { formatDateAndTime } from "@waylo-commerce/utils"
import { useState } from "react"
import { useCustomerProductLists } from "../queries"
import { ProductListVisibilityBadge } from "./product-list-visibility-badge"

const PAGE_SIZE = 10

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`

export const ProductListsSection = ({ customerId }: { customerId: string }) => {
  const [pageIndex, setPageIndex] = useState(0)
  const { data, isLoading, isError } = useCustomerProductLists(customerId, {
    limit: PAGE_SIZE,
    offset: pageIndex * PAGE_SIZE,
  })

  const productLists = data?.product_lists ?? []
  const count = data?.count ?? 0
  const pageCount = Math.max(1, Math.ceil(count / PAGE_SIZE))
  const first = pageIndex * PAGE_SIZE + 1
  const last = Math.min(count, (pageIndex + 1) * PAGE_SIZE)

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <Heading level="h2">Product lists</Heading>
      </div>
      {isLoading ? (
        <div className="px-6 py-4">
          <Text size="small" className="text-ui-fg-subtle">
            Loading…
          </Text>
        </div>
      ) : isError ? (
        <div className="px-6 py-4">
          <Text size="small" className="text-ui-fg-error">
            Couldn't load product lists.
          </Text>
        </div>
      ) : !productLists.length ? (
        <NoRecords title="No product lists" message="There are no product lists to display." />
      ) : (
        <>
          {productLists.map((productList) => (
            <div key={productList.id} className="flex items-center justify-between gap-x-4 px-6 py-4">
              <div className="flex min-w-0 flex-col">
                <div className="flex items-center gap-x-2">
                  <Text size="small" weight="plus" leading="compact" className="truncate">
                    {productList.name}
                  </Text>
                  <ProductListVisibilityBadge productList={productList} />
                </div>
                <Text size="xsmall" className="text-ui-fg-muted">
                  Updated {formatDateAndTime(productList.updated_at)}
                </Text>
              </div>
              <Text size="small" className="text-ui-fg-subtle tabular-nums">
                {plural(productList.item_count, "item")}
              </Text>
            </div>
          ))}
          {count > PAGE_SIZE && (
            <div className="flex items-center justify-between px-6 py-4">
              <Text size="small" className="text-ui-fg-subtle tabular-nums">
                {first}–{last} of {count}
              </Text>
              <div className="flex items-center gap-x-2">
                <Button
                  size="small"
                  variant="secondary"
                  disabled={pageIndex === 0}
                  onClick={() => setPageIndex((index) => Math.max(0, index - 1))}
                >
                  Previous
                </Button>
                <Button
                  size="small"
                  variant="secondary"
                  disabled={pageIndex >= pageCount - 1}
                  onClick={() => setPageIndex((index) => Math.min(pageCount - 1, index + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </Container>
  )
}

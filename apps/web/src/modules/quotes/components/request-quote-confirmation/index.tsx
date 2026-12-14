import { toast } from "@waylo-commerce/ui/components/toaster"
import { createQuote } from "@/lib/data/quotes"
import { convertToLocale } from "@/lib/util/money"
import { HttpTypes } from "@medusajs/types"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  dialogButtonVariants,
} from "@waylo-commerce/ui/components/dialog"
import { useNavigate, useParams } from "@tanstack/react-router"
import { useState } from "react"

type QuoteCart = Pick<HttpTypes.StoreCart, "currency_code" | "total"> & {
  items?: HttpTypes.StoreCartLineItem[] | null
}

export const RequestQuoteConfirmation = ({
  children,
  cart,
}: {
  children: React.ReactNode
  cart?: QuoteCart | null
}) => {
  const [requesting, setRequesting] = useState(false)
  const [open, setOpen] = useState(false)
  const { countryCode } = useParams({ strict: false })
  const navigate = useNavigate()

  const handleCreateQuoteRequest = async () => {
    setRequesting(true)

    try {
      const { quote } = await createQuote()

      navigate({ href: `/${countryCode}/account/quotes/details/${quote.id}` })
    } catch (error) {
      setRequesting(false)
      toast.error(
        error instanceof Error ? error.message : "Couldn't request a quote."
      )
    }

    setOpen(false)
    setRequesting(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader className="pr-12">
          <DialogTitle>Submit request for quote</DialogTitle>
          <DialogDescription>
            The seller will review the prices and send the quote back to you.
            Once you submit, this cart can&apos;t be checked out and you start a
            new one.
          </DialogDescription>
        </DialogHeader>

        {cart?.items && cart.items.length > 0 && (
          <div className="mx-6 mt-4 flex flex-col overflow-hidden rounded-xl bg-muted text-sm">
            <ul className="max-h-60 divide-y divide-border overflow-y-auto">
              {cart.items.map((item) => (
                <li key={item.id} className="flex justify-between gap-x-4 px-3.5 py-2.5">
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate font-medium text-foreground">
                      {item.product_title ?? item.title}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {item.variant_title ? `${item.variant_title} · ` : ""}
                      {item.quantity} ×{" "}
                      {convertToLocale({
                        amount: item.unit_price,
                        currency_code: cart.currency_code,
                      })}
                    </span>
                  </div>
                  <span className="shrink-0 text-foreground">
                    {convertToLocale({
                      amount: item.total ?? item.unit_price * item.quantity,
                      currency_code: cart.currency_code,
                    })}
                  </span>
                </li>
              ))}
            </ul>
            <div className="flex justify-between border-t border-border px-3.5 py-2.5 font-semibold text-foreground">
              <span>Cart total</span>
              <span>
                {convertToLocale({
                  amount: cart.total ?? 0,
                  currency_code: cart.currency_code,
                })}
              </span>
            </div>
          </div>
        )}

        <DialogFooter>
          <DialogClose
            disabled={requesting}
            className={dialogButtonVariants({ variant: "secondary" })}
          >
            Cancel
          </DialogClose>
          <button
            type="button"
            onClick={handleCreateQuoteRequest}
            disabled={requesting}
            className={dialogButtonVariants()}
          >
            {requesting ? "Submitting…" : "Submit"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

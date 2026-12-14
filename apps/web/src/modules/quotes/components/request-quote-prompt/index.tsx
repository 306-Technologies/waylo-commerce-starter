import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@waylo-commerce/ui/components/dialog"

import LocalizedClientLink from "@/modules/common/components/localized-client-link"

const LINK = "font-medium text-accent-foreground underline-offset-2 hover:underline"

export const RequestQuotePrompt = ({
  children,
  signedIn = false,
}: {
  children: React.ReactNode
  signedIn?: boolean
}) => (
  <Dialog>
    <DialogTrigger asChild>{children}</DialogTrigger>
    <DialogContent className="max-w-md" aria-describedby={undefined}>
      <DialogHeader className="pr-12">
        <DialogTitle>Request a quote</DialogTitle>
      </DialogHeader>
      <div className="flex flex-col gap-4 px-6 pb-6 pt-3 text-sm text-muted-foreground">
        <ol className="ml-5 flex list-decimal flex-col gap-1.5">
          {!signedIn && (
            <li>
              <DialogClose asChild>
                <LocalizedClientLink className={LINK} href="/account">
                  Log in
                </LocalizedClientLink>
              </DialogClose>
              {" or "}
              <DialogClose asChild>
                <LocalizedClientLink className={LINK} href="/account">
                  create an account
                </LocalizedClientLink>
              </DialogClose>
            </li>
          )}
          <li>Add products to your cart</li>
          <li>Open your cart and click &ldquo;Request a quote&rdquo;</li>
        </ol>
        <p>We will then get back to you as soon as possible over email.</p>
      </div>
    </DialogContent>
  </Dialog>
)

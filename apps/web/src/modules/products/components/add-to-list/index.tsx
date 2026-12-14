import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  dialogButtonVariants,
} from "@waylo-commerce/ui/components/dialog"
import { Input } from "@waylo-commerce/ui/components/input"
import { RadioGroup, RadioGroupItem, RadioIndicator } from "@waylo-commerce/ui/components/radio-group"
import { toast } from "@waylo-commerce/ui/components/toaster"
import { getRouteApi } from "@tanstack/react-router"
import { ListPlusIcon } from "lucide-react"
import { type FormEvent, useState } from "react"

import { addToProductList, listProductLists } from "@/lib/data/product-lists"
import { FEATURES } from "@/lib/features"
import type { ProductList, ProductListLine } from "@/types/product-list"

const mainRoute = getRouteApi("/$countryCode/_main")

const NEW_LIST = "new"

const ROW =
  "flex w-full cursor-pointer items-center gap-3 rounded-xl border border-border px-3.5 py-2.5 text-left text-ui transition-colors hover:bg-muted data-[state=checked]:border-primary"

/**
 * "Add to list" beside add to cart: puts the quantities picked in the buy box on one of the buyer's lists, or on a
 * new one. A variant already on the list takes the new quantity. Signed-in buyers only.
 */
const AddToListButton = ({ lines, className }: { lines: ProductListLine[]; className?: string }) => {
  const { customer } = mainRoute.useLoaderData()
  const [open, setOpen] = useState(false)
  const [lists, setLists] = useState<ProductList[] | null>(null)
  const [choice, setChoice] = useState(NEW_LIST)
  const [name, setName] = useState("")
  const [busy, setBusy] = useState(false)

  if (!FEATURES.productLists || !customer) return null

  const units = lines.reduce((sum, line) => sum + line.quantity, 0)
  const isNew = choice === NEW_LIST
  const canSubmit = Boolean(lines.length) && (!isNew || Boolean(name.trim()))

  const handleOpenChange = async (next: boolean) => {
    if (busy) return
    setOpen(next)
    if (!next) {
      setName("")
      return
    }
    setLists(null)
    const own = await listProductLists()
      .then((productLists) => productLists.filter((productList) => productList.is_owner))
      .catch(() => [])
    setLists(own)
    setChoice(own[0]?.id ?? NEW_LIST)
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!canSubmit) return
    setBusy(true)
    try {
      const productList = await addToProductList(
        isNew ? { name: name.trim(), items: lines } : { id: choice, items: lines }
      )
      toast.success(`Added to “${productList.name}”. Find it under Lists in your account.`)
      setOpen(false)
      setName("")
    } catch {
      toast.error("Couldn't add to the list. Try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => void handleOpenChange(true)}
        disabled={!lines.length}
        className={className}
        data-testid="add-to-list-button"
      >
        <ListPlusIcon aria-hidden size={16} />
        Add to list
      </button>

      <Dialog open={open} onOpenChange={(next) => void handleOpenChange(next)}>
        <DialogContent className="max-w-md" data-testid="add-to-list-dialog">
          <form onSubmit={submit}>
            <DialogHeader className="pr-12">
              <DialogTitle>Add to list</DialogTitle>
              <DialogDescription>
                {lines.length === 1
                  ? `Saves this product with a quantity of ${units}.`
                  : `Saves ${lines.length} products, ${units} units in all, with their quantities.`}
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-2 px-6 pt-4">
              {lists === null ? (
                <p className="py-3 text-ui text-muted-foreground">Loading your lists…</p>
              ) : (
                <RadioGroup value={choice} onValueChange={setChoice} aria-label="List" className="max-h-72 overflow-y-auto">
                  {lists.map((productList) => (
                    <RadioGroupItem key={productList.id} value={productList.id} className={ROW}>
                      <RadioIndicator checked={choice === productList.id} />
                      <span className="min-w-0 flex-1 truncate font-medium">{productList.name}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {productList.item_count} {productList.item_count === 1 ? "item" : "items"}
                      </span>
                    </RadioGroupItem>
                  ))}
                  <RadioGroupItem value={NEW_LIST} className={ROW} data-testid="add-to-list-new">
                    <RadioIndicator checked={isNew} />
                    <span className="font-medium">New list</span>
                  </RadioGroupItem>
                </RadioGroup>
              )}
              {isNew && lists !== null && (
                <Input
                  aria-label="New list name"
                  autoFocus
                  maxLength={120}
                  placeholder="For example, Cleaning supplies"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  data-testid="add-to-list-name"
                />
              )}
            </div>
            <DialogFooter>
              <DialogClose type="button" className={dialogButtonVariants({ variant: "secondary" })} disabled={busy}>
                Cancel
              </DialogClose>
              <button
                type="submit"
                disabled={!canSubmit || busy || lists === null}
                className={dialogButtonVariants()}
                data-testid="add-to-list-submit"
              >
                {busy ? "Adding…" : "Add to list"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default AddToListButton

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@waylo-commerce/ui/components/alert-dialog"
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
import { Input } from "@waylo-commerce/ui/components/input"
import { Label } from "@waylo-commerce/ui/components/label"
import { Switch } from "@waylo-commerce/ui/components/switch"
import { toast } from "@waylo-commerce/ui/components/toaster"
import { cn } from "@waylo-commerce/ui/lib/utils"
import { useNavigate, useParams } from "@tanstack/react-router"
import { CopyIcon, PencilIcon, PlusIcon, ShoppingCartIcon, Trash2Icon } from "lucide-react"
import { type FormEvent, type ReactNode, useId, useState } from "react"

import {
  addProductListToCart,
  copyProductList,
  createProductList,
  deleteProductList,
  updateProductList,
} from "@/lib/data/product-lists"
import {
  HEADER_BUTTON,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  SMALL_BUTTON,
} from "@/modules/account/components/account-card"
import LocalizedClientLink from "@/modules/common/components/localized-client-link"
import type { ProductList, ProductListCartResult } from "@/types/product-list"

const ICON_BUTTON =
  "rounded-lg p-1.5 text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:shadow-focus disabled:pointer-events-none disabled:opacity-50"

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`

/** "Added 3 items to your cart. 1 is no longer available." */
export const cartToast = ({ added, results }: { added: number; results: ProductListCartResult[] }) => {
  const unavailable = results.filter((result) => result.status === "unavailable").length
  const message = added ? `Added ${plural(added, "item")} to your cart.` : "Nothing was added to your cart."
  if (unavailable) {
    toast.warning(`${message} ${unavailable === 1 ? "1 item is" : `${unavailable} items are`} no longer available.`)
  } else {
    toast.success(message)
  }
}

/** A name field in a dialog, for creating and renaming lists. */
const ListNameDialog = ({
  trigger,
  title,
  description,
  submitLabel,
  initialName = "",
  onSubmit,
}: {
  trigger: ReactNode
  title: string
  description: string
  submitLabel: string
  initialName?: string
  onSubmit: (name: string) => Promise<void>
}) => {
  const id = useId()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState(initialName)
  const [busy, setBusy] = useState(false)
  const trimmed = name.trim()

  const handleOpenChange = (next: boolean) => {
    if (busy) {
      return
    }
    setOpen(next)
    setName(initialName)
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!trimmed) {
      return
    }
    setBusy(true)
    try {
      await onSubmit(trimmed)
      setOpen(false)
    } catch {
      toast.error("Couldn't save the list. Try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-w-md">
        <form onSubmit={submit}>
          <DialogHeader className="pr-12">
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-1.5 px-6 pt-4">
            <Label htmlFor={`${id}-name`} size="small" weight="plus">
              List name
            </Label>
            <Input
              id={`${id}-name`}
              required
              autoFocus
              maxLength={120}
              placeholder="For example, Cleaning supplies"
              value={name}
              onChange={(event) => setName(event.target.value)}
              data-testid="product-list-name-input"
            />
          </div>
          <DialogFooter>
            <DialogClose type="button" className={dialogButtonVariants({ variant: "secondary" })} disabled={busy}>
              Cancel
            </DialogClose>
            <button
              type="submit"
              disabled={!trimmed || busy}
              className={dialogButtonVariants()}
              data-testid="product-list-name-submit"
            >
              {busy ? "Saving…" : submitLabel}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/** "New list" in the account header: names the list, then opens it. */
export const CreateProductListButton = () => {
  const { countryCode = "" } = useParams({ strict: false })
  const navigate = useNavigate()

  return (
    <ListNameDialog
      trigger={
        <button type="button" className={HEADER_BUTTON} data-testid="product-list-create">
          <PlusIcon aria-hidden size={14} />
          New list
        </button>
      }
      title="New list"
      description="Keep products you order again in one place, with the quantity you usually buy."
      submitLabel="Create list"
      onSubmit={async (name) => {
        const created = await createProductList(name)
        await navigate({ href: `/${countryCode}/account/lists/${created.id}` })
      }}
    />
  )
}

export const RenameProductListButton = ({
  productList,
  icon = false,
}: {
  productList: ProductList
  icon?: boolean
}) => (
  <ListNameDialog
    trigger={
      icon ? (
        <button
          type="button"
          aria-label={`Rename ${productList.name}`}
          className={ICON_BUTTON}
          data-testid="product-list-rename"
        >
          <PencilIcon aria-hidden size={15} />
        </button>
      ) : (
        <button type="button" className={SECONDARY_BUTTON} data-testid="product-list-rename">
          <PencilIcon aria-hidden size={14} />
          Rename
        </button>
      )
    }
    title="Rename list"
    description="Colleagues you share it with see the new name too."
    submitLabel="Save"
    initialName={productList.name}
    onSubmit={async (name) => {
      await updateProductList({ id: productList.id, name })
      toast.success(`Renamed to "${name}".`)
    }}
  />
)

/** Shares an owner's list with their company, or says who can see it. */
export const ProductListSharing = ({ productList, inCompany }: { productList: ProductList; inCompany: boolean }) => {
  const [busy, setBusy] = useState(false)

  if (!productList.is_owner) {
    return <span className="text-muted-foreground">Shared with you</span>
  }
  if (!inCompany) {
    return <span className="text-muted-foreground">Only you</span>
  }

  const share = async (shared: boolean) => {
    setBusy(true)
    try {
      await updateProductList({ id: productList.id, shared })
    } catch {
      toast.error("Couldn't change sharing. Sharing needs permission to buy for your company.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <label className="flex w-fit cursor-pointer items-center gap-2.5 text-ui">
      <Switch
        checked={productList.shared}
        disabled={busy}
        onCheckedChange={(checked) => void share(checked)}
        aria-label={`Share ${productList.name} with my company`}
        data-testid="product-list-share"
      />
      <span className={productList.shared ? "font-medium" : "text-muted-foreground"}>
        {productList.shared ? "Company" : "Only you"}
      </span>
    </label>
  )
}

/** Adds every item, at its list quantity, to the buyer's cart. */
export const AddListToCartButton = ({ productList }: { productList: ProductList }) => {
  const { countryCode = "" } = useParams({ strict: false })
  const [busy, setBusy] = useState(false)

  const add = async () => {
    setBusy(true)
    try {
      cartToast(await addProductListToCart({ id: productList.id, countryCode }))
    } catch {
      toast.error("Couldn't add this list to your cart.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      onClick={() => void add()}
      disabled={busy || !productList.item_count}
      className={PRIMARY_BUTTON}
      data-testid="product-list-add-to-cart"
    >
      <ShoppingCartIcon aria-hidden size={14} />
      {busy ? "Adding…" : "Add all to cart"}
    </button>
  )
}

/** Copies a colleague's shared list into the buyer's own lists, then opens the copy. */
export const CopyProductListButton = ({ productList }: { productList: ProductList }) => {
  const { countryCode = "" } = useParams({ strict: false })
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)

  const copy = async () => {
    setBusy(true)
    try {
      const copied = await copyProductList(productList.id)
      toast.success(`Copied to your lists as "${copied.name}".`)
      await navigate({ href: `/${countryCode}/account/lists/${copied.id}` })
    } catch {
      toast.error("Couldn't copy this list.")
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      onClick={() => void copy()}
      disabled={busy}
      className={SECONDARY_BUTTON}
      data-testid="product-list-copy"
    >
      <CopyIcon aria-hidden size={14} />
      {busy ? "Copying…" : "Copy to my lists"}
    </button>
  )
}

/** Deletes the owner's list after asking. The icon form sits in list rows. */
export const DeleteProductListButton = ({
  productList,
  onDeleted,
  icon = false,
}: {
  productList: ProductList
  onDeleted?: () => void
  icon?: boolean
}) => {
  const [busy, setBusy] = useState(false)

  const remove = async () => {
    setBusy(true)
    try {
      await deleteProductList(productList.id)
      toast.success(`Deleted "${productList.name}".`)
      onDeleted?.()
    } catch {
      toast.error("Couldn't delete this list.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        {icon ? (
          <button
            type="button"
            disabled={busy}
            aria-label={`Delete ${productList.name}`}
            className={cn(ICON_BUTTON, "hover:text-destructive")}
            data-testid="product-list-delete"
          >
            <Trash2Icon aria-hidden size={15} />
          </button>
        ) : (
          <button
            type="button"
            disabled={busy}
            className={cn(SECONDARY_BUTTON, "text-destructive")}
            data-testid="product-list-delete"
          >
            <Trash2Icon aria-hidden size={14} />
            Delete
          </button>
        )}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete list</AlertDialogTitle>
          <AlertDialogDescription>
            Delete <strong>{productList.name}</strong>? Its items are removed with it
            {productList.shared ? ", and colleagues can no longer see it" : ""}.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="danger" onClick={() => void remove()}>
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/** A list row's actions: View, and Rename and Delete for the owner. */
const ProductListActions = ({ productList }: { productList: ProductList }) => (
  <span className="flex items-center justify-end gap-1.5">
    <LocalizedClientLink
      href={`/account/lists/${productList.id}`}
      className={SMALL_BUTTON}
      data-testid="product-list-view"
    >
      View
    </LocalizedClientLink>
    {productList.is_owner && (
      <>
        <RenameProductListButton productList={productList} icon />
        <DeleteProductListButton productList={productList} icon />
      </>
    )}
  </span>
)

export default ProductListActions

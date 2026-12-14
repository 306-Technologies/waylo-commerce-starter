import { type PointerEvent, forwardRef, useImperativeHandle, useRef } from "react"
import { SMALL_BUTTON } from "@/modules/account/components/account-card"

export type SignaturePadHandle = { toBlob: () => Promise<Blob | null>; isEmpty: () => boolean }

// Draws with a mouse, finger or pen. Exports a PNG with a transparent background.
export const SignaturePad = forwardRef<SignaturePadHandle, { label: string }>(({ label }, ref) => {
  const canvas = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const drawn = useRef(false)

  const point = (event: PointerEvent<HTMLCanvasElement>) => {
    const target = event.currentTarget
    const rect = target.getBoundingClientRect()
    return {
      x: ((event.clientX - rect.left) * target.width) / rect.width,
      y: ((event.clientY - rect.top) * target.height) / rect.height,
    }
  }

  const context = () => {
    const ctx = canvas.current?.getContext("2d")
    if (ctx) {
      ctx.lineWidth = 3
      ctx.lineCap = "round"
      ctx.strokeStyle = "#111"
    }
    return ctx
  }

  useImperativeHandle(ref, () => ({
    isEmpty: () => !drawn.current,
    toBlob: () =>
      new Promise((resolve) => {
        if (!canvas.current) {
          resolve(null)
          return
        }
        canvas.current.toBlob(resolve, "image/png")
      }),
  }))

  const clear = () => {
    const ctx = context()
    if (ctx && canvas.current) {
      ctx.clearRect(0, 0, canvas.current.width, canvas.current.height)
    }
    drawn.current = false
  }

  return (
    <div className="flex flex-col gap-2">
      <canvas
        ref={canvas}
        width={600}
        height={180}
        aria-label={label}
        className="h-[180px] w-full touch-none rounded-2xl border border-input bg-white"
        onPointerDown={(event) => {
          const ctx = context()
          if (!ctx) return
          event.currentTarget.setPointerCapture(event.pointerId)
          const { x, y } = point(event)
          ctx.beginPath()
          ctx.moveTo(x, y)
          drawing.current = true
        }}
        onPointerMove={(event) => {
          const ctx = context()
          if (!ctx || !drawing.current) return
          const { x, y } = point(event)
          ctx.lineTo(x, y)
          ctx.stroke()
          drawn.current = true
        }}
        onPointerUp={() => {
          drawing.current = false
        }}
      />
      <div>
        <button type="button" className={SMALL_BUTTON} onClick={clear}>
          Clear
        </button>
      </div>
    </div>
  )
})

SignaturePad.displayName = "SignaturePad"

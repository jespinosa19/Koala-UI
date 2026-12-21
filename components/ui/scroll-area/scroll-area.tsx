"use client"

import * as React from "react"
import { CaretLeft, CaretRight } from "@/lib/icons"
import { ScrollArea as ScrollAreaPrimitive } from "radix-ui"

import { Button } from "@/components/ui/button"
import { useLabels } from "@/lib/labels"

import "@/lib/scroll-fade"
import { useDragScroll, type DragScrollOrientation } from "@/lib/drag-scroll"
import { cn } from "@/lib/utils"
import { tv } from "@/lib/tv"

export const scrollAreaVariants = tv({
  slots: {
    root: "group/scroll-area relative overflow-hidden",
    viewport: [
      "size-full rounded-[inherit]",
      "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus",
      "transition-shadow duration-fast ease-out",
      "scroll-p-2",
    ],
    scrollbar: [
      "flex touch-none select-none p-0.5",
      "transition-[width,height] motion-reduce-fade",
      "data-[state=visible]:animate-in data-[state=visible]:fade-in-0",
      "data-[state=hidden]:animate-out data-[state=hidden]:fade-out-0",
      "duration-fast ease-out",
    ],
    thumb: [
      "relative flex-1 cursor-default rounded-full bg-foreground/20",
      "transition-colors duration-fast ease-out hover:bg-foreground/35 active:bg-foreground/45",
    ],
    corner: "bg-transparent",
    arrow: [
      "absolute top-1/2 z-10 -translate-y-1/2 rounded-full bg-popover text-muted-foreground shadow-md hover:bg-popover hover:text-foreground",
      "pointer-events-none opacity-0 transition-[opacity,color] duration-fast ease-out pointer-coarse:hidden",
      "data-[available]:group-hover/scroll-area:pointer-events-auto data-[available]:group-hover/scroll-area:opacity-100",
      "data-[available]:group-focus-within/scroll-area:pointer-events-auto data-[available]:group-focus-within/scroll-area:opacity-100",
    ],
  },
  variants: {
    orientation: {
      vertical: { scrollbar: "h-full w-2.5 hover:w-3" },
      horizontal: { scrollbar: "h-2.5 flex-col hover:h-3" },
    },
    draggable: {
      true: {
        viewport: [
          "select-none data-[overflowing]:cursor-grab",
          "data-[dragging]:cursor-grabbing [&[data-dragging]_*]:cursor-grabbing",
        ],
      },
    },
  },
})

type Orientation = DragScrollOrientation

const FADE: Record<Orientation, string> = {
  vertical: "scroll-fade",
  horizontal: "scroll-fade-x",
  both: "scroll-fade",
}

export interface ScrollAreaProps extends React.ComponentProps<typeof ScrollAreaPrimitive.Root> {
  orientation?: Orientation
  fade?: boolean
  draggable?: boolean
  arrows?: boolean
  focusable?: boolean
  viewportRef?: React.Ref<HTMLDivElement>
}

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches

export function ScrollArea({
  className,
  orientation = "vertical",
  fade = false,
  draggable = false,
  arrows = false,
  focusable = false,
  viewportRef,
  children,
  ...props
}: ScrollAreaProps) {
  const slots = scrollAreaVariants({ draggable })
  const labels = useLabels()
  const vertical = orientation !== "horizontal"
  const horizontal = orientation !== "vertical"
  const withArrows = arrows && orientation === "horizontal"
  const { attach: attachDrag, viewportProps } = useDragScroll(draggable, orientation, viewportRef)
  const viewport = React.useRef<HTMLDivElement | null>(null)
  const [edges, setEdges] = React.useState({ start: true, end: true })
  const measure = React.useCallback(() => {
    const el = viewport.current
    if (!el) return
    const start = el.scrollLeft <= 1
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1
    setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }))
  }, [])
  const attach = React.useCallback(
    (node: HTMLDivElement | null) => {
      viewport.current = node
      const detach = attachDrag(node)
      let observer: ResizeObserver | undefined
      if (node && withArrows && typeof ResizeObserver !== "undefined") {
        observer = new ResizeObserver(measure)
        observer.observe(node)
        if (node.firstElementChild) observer.observe(node.firstElementChild)
      }
      return () => {
        observer?.disconnect()
        if (typeof detach === "function") detach()
      }
    },
    [attachDrag, withArrows, measure],
  )
  const page = (step: 1 | -1) => {
    const el = viewport.current
    if (!el) return
    el.scrollBy({ left: step * el.clientWidth * 0.8, behavior: reducedMotion() ? "auto" : "smooth" })
  }
  return (
    <ScrollAreaPrimitive.Root data-slot="scroll-area" className={slots.root({ className })} {...props}>
      <ScrollAreaPrimitive.Viewport
        ref={attach}
        data-slot="scroll-area-viewport"
        {...viewportProps}
        tabIndex={focusable ? 0 : viewportProps.tabIndex}
        onScroll={withArrows ? measure : undefined}
        className={slots.viewport({
          className: cn(
            fade && FADE[orientation],
            !horizontal && "[&>div]:!block",
          ),
        })}
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      {vertical && <ScrollAreaScrollbar orientation="vertical" />}
      {horizontal && <ScrollAreaScrollbar orientation="horizontal" hidden={withArrows} />}
      {withArrows ? (
        <>
          <Button
            type="button"
            variant="secondary"
            iconOnly
            tooltip={false}
            tabIndex={-1}
            aria-label={labels.scrollBack}
            data-slot="scroll-area-arrow"
            data-available={edges.start ? undefined : ""}
            className={slots.arrow({ className: "left-2" })}
            onClick={() => page(-1)}
          >
            <CaretLeft weight="bold" aria-hidden />
          </Button>
          <Button
            type="button"
            variant="secondary"
            iconOnly
            tooltip={false}
            tabIndex={-1}
            aria-label={labels.scrollForward}
            data-slot="scroll-area-arrow"
            data-available={edges.end ? undefined : ""}
            className={slots.arrow({ className: "right-2" })}
            onClick={() => page(1)}
          >
            <CaretRight weight="bold" aria-hidden />
          </Button>
        </>
      ) : null}
      {vertical && horizontal && <ScrollAreaPrimitive.Corner data-slot="scroll-area-corner" className={slots.corner()} />}
    </ScrollAreaPrimitive.Root>
  )
}

function ScrollAreaScrollbar({
  orientation,
  hidden = false,
}: {
  orientation: "vertical" | "horizontal"
  hidden?: boolean
}) {
  const slots = scrollAreaVariants({ orientation })
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      className={slots.scrollbar({ className: hidden ? "pointer-events-none !opacity-0" : undefined })}
    >
      <ScrollAreaPrimitive.Thumb data-slot="scroll-area-thumb" className={slots.thumb()} />
    </ScrollAreaPrimitive.Scrollbar>
  )
}

"use client"

import * as React from "react"
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui"

import { createContext } from "@/lib/create-context"
import { useFieldContext } from "@/lib/field-context"
import { cn } from "@/lib/utils"
import { useButtonSize } from "@/lib/surface"
import { tv, type VariantProps } from "@/lib/tv"
import { hitY } from "@/lib/hit-area"
import { toggleItemBase } from "@/components/ui/toggle"
import { Tooltip, TooltipGroup, type TooltipProps } from "@/components/ui/tooltip/tooltip"

declare const process: { env: { NODE_ENV?: string } }

const hitX = hitY

export const toggleGroupVariants = tv({
  slots: {
    root: "group/toggle-group inline-flex items-center gap-2",
    thumb: "pointer-events-none absolute left-0 top-0 z-0",
    thumbSurface: [
      "block size-full rounded-[inherit] bg-thumb shadow-xs ring-1 ring-border-soft",
      "transition-[scale] duration-fast ease-out motion-reduce-fade",
    ],
    item: [
      ...toggleItemBase,
      "transition duration-fast ease-out",
    ],
    mark: "size-2.5 shrink-0 rounded-full bg-(--toggle-group-mark)",
  },
  variants: {
    variant: {
      outline: {},
      segmented: {
        root: "relative gap-0.5 bg-track",
        item: [
          "z-10 border-transparent bg-transparent",
          "data-[state=off]:hover:bg-transparent data-[state=off]:hover:text-foreground",
          "data-[state=on]:border-transparent data-[state=on]:text-foreground",
          "data-[state=on]:ring-0 data-[state=on]:ring-border-soft",
          "group-data-[thumb=off]/toggle-group:data-[state=on]:bg-thumb",
          "group-data-[thumb=off]/toggle-group:data-[state=on]:shadow-xs",
          "group-data-[thumb=off]/toggle-group:data-[state=on]:ring-1",
        ],
      },
      ghost: {
        item: [
          "border-transparent bg-transparent text-foreground",
          "underline decoration-transparent decoration-[1.5px] underline-offset-[6px]",
          "data-[state=on]:border-transparent data-[state=on]:font-medium data-[state=on]:ring-0 data-[state=on]:decoration-foreground",
        ],
      },
    },
    size: {
      sm: { root: "[--button-corner:var(--radius-md)]", item: `h-control-sm px-2.5 text-sm has-[>svg]:px-2 ${hitX}` },
      md: { root: "[--button-corner:calc(var(--radius)*0.8333)]", item: `h-control-md px-3 text-sm has-[>svg]:px-2.5 ${hitX}` },
      lg: { root: "[--button-corner:calc(var(--radius)*0.9167)]", item: `h-control-lg px-3.5 text-sm has-[>svg]:px-3 ${hitX}` },
      xl: { root: "[--button-corner:calc(var(--radius)*1.125)]", item: "h-control-xl px-6 text-base has-[>svg]:px-5 [&_svg:not([class*='size-'])]:size-5" },
    },
    iconOnly: {
      true: {},
      false: {},
    },
  },
  compoundVariants: [
    { size: "sm", iconOnly: true, className: { item: "w-control-sm px-0 has-[>svg]:px-0 [&_svg:not([class*='size-'])]:size-4 in-data-touch:[&_svg:not([class*='size-'])]:size-5" } },
    { size: "md", iconOnly: true, className: { item: "w-control-md px-0 has-[>svg]:px-0 [&_svg:not([class*='size-'])]:size-4.5 in-data-touch:[&_svg:not([class*='size-'])]:size-5" } },
    { size: "lg", iconOnly: true, className: { item: "w-control-lg px-0 has-[>svg]:px-0 [&_svg:not([class*='size-'])]:size-5 in-data-touch:[&_svg:not([class*='size-'])]:size-5.5" } },
    { size: "xl", iconOnly: true, className: { item: "w-control-xl px-0 has-[>svg]:px-0 [&_svg:not([class*='size-'])]:size-5.5 in-data-touch:[&_svg:not([class*='size-'])]:size-6" } },
    {
      variant: "segmented",
      className: {
        root: "h-fit rounded-[calc(var(--button-radius,var(--button-corner))+0.125rem)] p-0.5",
        thumb: "rounded-[var(--button-radius,var(--button-corner))]",
      },
    },
    { variant: "segmented", size: "sm", className: { root: "[--button-corner:var(--radius-sm)]", item: "h-[calc(var(--spacing-control-sm)-0.25rem)] px-2.5 has-[>svg]:px-2" } },
    { variant: "segmented", size: "md", className: { item: "h-[calc(var(--spacing-control-md)-0.25rem)] px-3 has-[>svg]:px-2.5" } },
    { variant: "segmented", size: "lg", className: { item: "h-[calc(var(--spacing-control-lg)-0.25rem)] px-4 has-[>svg]:px-3" } },
    { variant: "segmented", size: "xl", className: { item: "h-[calc(var(--spacing-control-xl)-0.25rem)] px-5 has-[>svg]:px-4" } },
    { variant: "segmented", size: "sm", iconOnly: true, className: { item: "w-[calc(var(--spacing-control-sm)-0.25rem)] px-0 has-[>svg]:px-0 [&_svg:not([class*='size-'])]:size-4 in-data-touch:[&_svg:not([class*='size-'])]:size-5" } },
    { variant: "segmented", size: "md", iconOnly: true, className: { item: "w-[calc(var(--spacing-control-md)-0.25rem)] px-0 has-[>svg]:px-0 [&_svg:not([class*='size-'])]:size-4 in-data-touch:[&_svg:not([class*='size-'])]:size-5" } },
    { variant: "segmented", size: "lg", iconOnly: true, className: { item: "w-[calc(var(--spacing-control-lg)-0.25rem)] px-0 has-[>svg]:px-0 [&_svg:not([class*='size-'])]:size-4.5 in-data-touch:[&_svg:not([class*='size-'])]:size-5.5" } },
    { variant: "segmented", size: "xl", iconOnly: true, className: { item: "w-[calc(var(--spacing-control-xl)-0.25rem)] px-0 has-[>svg]:px-0 [&_svg:not([class*='size-'])]:size-5 in-data-touch:[&_svg:not([class*='size-'])]:size-6" } },
  ],
  defaultVariants: {
    variant: "outline",
    size: "md",
  },
})

type ToggleGroupSlots = ReturnType<typeof toggleGroupVariants>
const [ToggleGroupProvider, useToggleGroupContext] =
  createContext<{ slots: ToggleGroupSlots; variant: ToggleGroupProps["variant"] }>("ToggleGroup")

function useSelectedThumb(rootRef: React.RefObject<HTMLDivElement | null>, enabled: boolean) {
  const [style, setStyle] = React.useState<React.CSSProperties>()
  const [ready, setReady] = React.useState(false)
  const [animate, setAnimate] = React.useState(false)

  React.useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || !enabled) return

    const measure = () => {
      const on = root.querySelectorAll<HTMLElement>('[data-state="on"]')
      if (on.length !== 1) {
        setReady(false)
        return
      }
      const { offsetLeft: left, offsetTop: top, offsetWidth: width, offsetHeight: height } = on[0]
      setStyle({ transform: `translate(${left}px, ${top}px)`, width, height })
      setReady(true)
    }

    measure()

    const raf = requestAnimationFrame(() => setAnimate(true))

    const ro = new ResizeObserver(measure)
    ro.observe(root)
    for (const child of root.children) ro.observe(child)

    const mo = new MutationObserver(measure)
    mo.observe(root, { attributes: true, attributeFilter: ["data-state"], subtree: true })

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      mo.disconnect()
    }
  }, [rootRef, enabled])

  return { style, ready, animate }
}

export type ToggleGroupProps = React.ComponentProps<typeof ToggleGroupPrimitive.Root> &
  Omit<VariantProps<typeof toggleGroupVariants>, "iconOnly">

export function ToggleGroup({
  className,
  size,
  variant,
  children,
  ref,
  disabled,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  ...props
}: ToggleGroupProps) {
  const field = useFieldContext()
  const resolved = useButtonSize(size)
  const slots = toggleGroupVariants({ size: resolved === "xs" || resolved === "2xs" ? "sm" : resolved, variant })
  const segmented = variant === "segmented"
  const rootRef = React.useRef<HTMLDivElement>(null)
  const { style, ready, animate } = useSelectedThumb(rootRef, segmented)

  return (
    <ToggleGroupProvider slots={slots} variant={variant}>
      <ToggleGroupPrimitive.Root
        ref={(node) => {
          rootRef.current = node
          if (typeof ref === "function") return ref(node)
          if (ref) ref.current = node
        }}
        data-slot="toggle-group"
        data-thumb={segmented ? (ready ? "on" : "off") : undefined}
        disabled={disabled ?? field?.disabled}
        aria-labelledby={ariaLabelledBy ?? (props["aria-label"] ? undefined : field?.labelledBy)}
        aria-describedby={ariaDescribedBy ?? field?.describedBy}
        className={slots.root({ className })}
        {...props}
      >
        {segmented && (
          <span
            aria-hidden
            data-slot="toggle-group-indicator"
            className={cn(
              slots.thumb(),
              ready ? "opacity-100" : "opacity-0",
              animate &&
                "transition-[transform,width,height,opacity] duration-base ease-out motion-reduce-fade",
            )}
            style={style}
          >
            <span className={slots.thumbSurface()} />
          </span>
        )}
        <TooltipGroup>{children}</TooltipGroup>
      </ToggleGroupPrimitive.Root>
    </ToggleGroupProvider>
  )
}

export interface ToggleGroupItemProps extends Omit<React.ComponentProps<typeof ToggleGroupPrimitive.Item>, "color"> {
  color?: string
  iconOnly?: boolean
  tooltip?: React.ReactNode | false
  tooltipPlacement?: TooltipProps["placement"]
}

export function ToggleGroupItem({
  className,
  children,
  color,
  iconOnly = false,
  tooltip,
  tooltipPlacement,
  asChild,
  ...props
}: ToggleGroupItemProps) {
  const { slots } = useToggleGroupContext("ToggleGroupItem")

  const ariaLabel = props["aria-label"]
  const ariaLabelledby = props["aria-labelledby"]
  const name =
    ariaLabel ?? (iconOnly && !ariaLabelledby && typeof tooltip === "string" ? tooltip : undefined)

  React.useEffect(() => {
    if (process.env.NODE_ENV !== "production" && iconOnly && !name && !ariaLabelledby) {
      console.warn(
        "ToggleGroupItem: an `iconOnly` item has no accessible name. Pass `aria-label` (or a " +
          "string `tooltip`) so assistive tech can announce it.",
      )
    }
  }, [iconOnly, name, ariaLabelledby])

  const item = (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={slots.item({ iconOnly, className })}
      asChild={asChild}
      {...props}
      aria-label={name}
    >
      {color ? (
        <span
          aria-hidden="true"
          data-slot="toggle-group-item-mark"
          className={slots.mark()}
          style={{ "--toggle-group-mark": color } as React.CSSProperties}
        />
      ) : null}
      {children}
    </ToggleGroupPrimitive.Item>
  )

  const tooltipContent = tooltip === false ? null : (tooltip ?? (iconOnly ? ariaLabel : undefined))
  if (tooltipContent) {
    return (
      <Tooltip auto content={tooltipContent} placement={tooltipPlacement ?? "top"}>
        {item}
      </Tooltip>
    )
  }
  return item
}

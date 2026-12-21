"use client"

import * as React from "react"
import { Info, type IconComponent } from "@/lib/icons"

import { tv, type VariantProps } from "@/lib/tv"
import { hitBox } from "@/lib/hit-area"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

export const toggletipVariants = tv({
  slots: {
    trigger: [
      "relative inline-flex shrink-0 cursor-help items-center justify-center rounded-full text-muted-foreground/70 outline-none",
      "transition-colors duration-fast ease-out hover:text-foreground focus-visible:text-foreground data-[state=open]:text-foreground",
      "focus-visible:ring-2 focus-visible:ring-focus",
      hitBox,
    ],
    content: [
      "w-auto max-w-[min(--spacing(80),var(--radix-popover-content-available-width))] text-xs text-pretty",
      "shadow-md ring-0",
    ],
  },
  variants: {
    size: {
      // Inline with a label: the target grows sideways, not down into the control under it.
      sm: { trigger: "[&_svg]:size-3.5 before:h-6 before:w-10 pointer-coarse:before:h-7 pointer-coarse:before:w-11" },
      md: { trigger: "[&_svg]:size-4" },
    },
    variant: {
      text: {
        content: "rounded-sm bg-tooltip px-1.5 py-0.5 font-medium text-tooltip-foreground ring-1 ring-tooltip-edge [--surface:var(--tooltip)]",
      },
      graph: {
        content:
          "flex flex-col items-start gap-2 rounded-lg bg-tooltip px-3 py-2.5 text-left text-tooltip-foreground shadow-lg ring-1 ring-tooltip-edge [--surface:var(--tooltip)]",
      },
      properties: {
        content:
          "flex flex-col rounded-lg bg-popover p-1 text-left text-popover-foreground shadow-lg ring-1 ring-popover-edge ring-inset [--surface:var(--popover)]",
      },
    },
  },
  defaultVariants: { size: "md", variant: "text" },
})

export const toggletipPropertiesVariants = tv({
  slots: {
    title: "flex items-baseline justify-between gap-4 px-1.5 py-1 font-medium text-foreground",
    meta: "text-muted-foreground tabular-nums",
    list: "grid grid-cols-[auto_1fr] gap-x-4",
    property: "col-span-2 grid h-6 grid-cols-subgrid items-center px-1.5",
    label: "flex items-center gap-1.5 text-muted-foreground [&_svg]:size-3.5 [&_svg]:shrink-0",
    value: "flex min-w-0 items-baseline gap-1 whitespace-nowrap tabular-nums",
    hint: "text-muted-foreground",
  },
})

export interface ToggletipTitleProps extends React.ComponentProps<"div"> {
  meta?: React.ReactNode
}

export function ToggletipTitle({ meta, className, children, ...props }: ToggletipTitleProps) {
  const slots = toggletipPropertiesVariants()
  return (
    <div data-slot="toggletip-title" className={slots.title({ className })} {...props}>
      <span>{children}</span>
      {meta != null ? <span className={slots.meta()}>{meta}</span> : null}
    </div>
  )
}

export function ToggletipProperties({ className, ...props }: React.ComponentProps<"dl">) {
  const slots = toggletipPropertiesVariants()
  return <dl data-slot="toggletip-properties" className={slots.list({ className })} {...props} />
}

export interface ToggletipPropertyProps extends React.ComponentProps<"div"> {
  label: React.ReactNode
  icon?: IconComponent
  hint?: React.ReactNode
}

export function ToggletipProperty({ label, icon: Icon, hint, className, children, ...props }: ToggletipPropertyProps) {
  const slots = toggletipPropertiesVariants()
  return (
    <div data-slot="toggletip-property" className={slots.property({ className })} {...props}>
      <dt className={slots.label()}>
        {Icon ? <Icon weight="bold" aria-hidden /> : null}
        {label}
      </dt>
      <dd className={slots.value()}>
        {children}
        {hint != null ? <span className={slots.hint()}>{hint}</span> : null}
      </dd>
    </div>
  )
}

export interface ToggletipProps extends VariantProps<typeof toggletipVariants> {
  /** What the bubble says. One or two sentences and at most one link, or with `properties` a title and a few facts: anything more is a Popover. */
  content: React.ReactNode
  /** A custom trigger. Defaults to an info button. */
  children?: React.ReactElement
  /** Accessible name of the default info button. */
  label?: string
  side?: "top" | "right" | "bottom" | "left"
  align?: "start" | "center" | "end"
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Classes for the bubble, merged last. */
  className?: string
  triggerClassName?: string
}

/**
 * Extra information behind a trigger that works on every input. A pointer that can hover gets a
 * tooltip; a click or a tap pins it open; Escape or a tap outside closes it. Use it where a tooltip
 * would hide something a touch user also needs, like the info icon beside a title or a label.
 */
export function Toggletip({
  content,
  children,
  label = "More information",
  side = "top",
  align = "center",
  size,
  variant,
  open,
  defaultOpen,
  onOpenChange,
  className,
  triggerClassName,
}: ToggletipProps) {
  const slots = toggletipVariants({ size, variant })
  return (
    <Popover
      openOnHover
      delay={150}
      closeDelay={100}
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange ? (next) => onOpenChange(next) : undefined}
    >
      {children ? (
        <PopoverTrigger asChild data-slot="toggletip-trigger">
          {children}
        </PopoverTrigger>
      ) : (
        <PopoverTrigger data-slot="toggletip-trigger" aria-label={label} className={slots.trigger({ className: triggerClassName })}>
          <Info weight="bold" aria-hidden />
        </PopoverTrigger>
      )}
      <PopoverContent
        data-slot="toggletip"
        data-variant={variant ?? "text"}
        side={side}
        align={align}
        sideOffset={6}
        className={slots.content({ className })}
      >
        {content}
      </PopoverContent>
    </Popover>
  )
}

"use client"

import * as React from "react"
import { Collapsible as CollapsiblePrimitive } from "radix-ui"
import { CaretDown, CaretRight, Plus } from "@/lib/icons"

import { foldBody, useFoldLive } from "@/lib/disclosure"
import { hitX } from "@/lib/hit-area"
import { cn } from "@/lib/utils"
import { tv, type VariantProps } from "@/lib/tv"

export const collapsibleVariants = tv({
  slots: {
    root: "",
    trigger: [
      "group/collapsible-trigger inline-flex cursor-pointer select-none items-center gap-1.5 rounded-sm text-sm font-medium text-foreground",
      "transition-colors duration-fast ease-out hover:text-foreground/80",
      "outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background",
      "disabled:cursor-not-allowed disabled:opacity-50",
      "[&_svg]:pointer-events-none",
      hitX,
    ],
    icon: "size-4 shrink-0 text-muted-foreground",
    content: [
      "flow-root",
      "data-[state=open]:animate-disclosure-open data-[state=closed]:animate-disclosure-close",
    ],
    body: foldBody,
  },
  variants: {
    marker: {
      caret: { icon: "size-3.5 caret-turn group-data-[state=open]/collapsible-trigger:rotate-180" },
      branch: { icon: "size-3.5 caret-turn group-data-[state=open]/collapsible-trigger:rotate-90" },
      plus: { icon: "caret-turn group-data-[state=open]/collapsible-trigger:rotate-45" },
    },
  },
  defaultVariants: { marker: "caret" },
})

export type CollapsibleProps = React.ComponentProps<typeof CollapsiblePrimitive.Root>

export function Collapsible({ className, ...props }: CollapsibleProps) {
  const { root } = collapsibleVariants()
  return (
    <CollapsiblePrimitive.Root data-slot="collapsible" className={root({ className }) || undefined} {...props} />
  )
}

export function CollapsibleTrigger({
  className,
  asChild,
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.Trigger>) {
  const { trigger } = collapsibleVariants()
  return (
    <CollapsiblePrimitive.Trigger
      data-slot="collapsible-trigger"
      asChild={asChild}
      className={asChild ? cn("group/collapsible-trigger", className) : trigger({ className })}
      {...props}
    />
  )
}

const MARKS = { caret: CaretDown, branch: CaretRight, plus: Plus } as const

export interface CollapsibleIconProps
  extends Omit<React.ComponentProps<"svg">, "ref">,
    Pick<VariantProps<typeof collapsibleVariants>, "marker"> {}

export function CollapsibleIcon({ className, marker, ...props }: CollapsibleIconProps) {
  const resolved = marker ?? "caret"
  const { icon } = collapsibleVariants({ marker: resolved })
  const Mark = MARKS[resolved]
  return (
    <Mark weight="bold" data-slot="collapsible-icon" aria-hidden className={icon({ className })} {...props} />
  )
}

export function CollapsibleContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.Content>) {
  const slots = collapsibleVariants()
  const live = useFoldLive()
  return (
    <CollapsiblePrimitive.Content data-slot="collapsible-content" className={slots.content()} {...props}>
      <div data-slot="collapsible-body" data-live={live || undefined} className={slots.body({ className })}>
        {children}
      </div>
    </CollapsiblePrimitive.Content>
  )
}

"use client"

import * as React from "react"
import { Slot } from "radix-ui"
import { ArrowLeft, ArrowRight } from "koala-icons"

import { Card } from "@/components/ui/card"
import { useLabels } from "@/lib/labels"
import { tv } from "@/lib/tv"

export const pagerVariants = tv({
  slots: {
    root: "grid w-full grid-cols-1 gap-3 sm:grid-cols-2",
    item: "group min-h-10 min-w-0 flex-row items-center gap-3 px-4 py-4 no-underline",
    arrow: [
      "size-4 shrink-0 text-muted-foreground",
      "transition-[translate,color] duration-fast ease-out motion-reduce:transition-none",
      "group-hover:text-foreground",
    ],
    body: "flex min-w-0 flex-1 flex-col gap-0.5",
    label: "text-xs text-muted-foreground",
    title: "truncate text-sm font-medium text-foreground",
    description: "line-clamp-2 text-sm text-pretty text-muted-foreground",
  },
  variants: {
    direction: {
      previous: {
        item: "sm:col-start-1",
        arrow: "group-hover:-translate-x-0.5",
      },
      next: {
        item: "flex-row-reverse text-right sm:col-start-2",
        arrow: "group-hover:translate-x-0.5",
      },
    },
  },
  defaultVariants: {
    direction: "next",
  },
})

export type PagerProps = React.ComponentProps<"nav">

export function Pager({ className, "aria-label": ariaLabel, ...props }: PagerProps) {
  const labels = useLabels()
  const { root } = pagerVariants()
  return (
    <nav
      data-slot="pager"
      aria-label={ariaLabel ?? labels.pagination}
      className={root({ className })}
      {...props}
    />
  )
}

export interface PagerItemProps extends Omit<React.ComponentProps<"a">, "title"> {
  direction: "previous" | "next"
  title: React.ReactNode
  description?: React.ReactNode
  label?: React.ReactNode
  asChild?: boolean
}

export function PagerItem({
  direction,
  title,
  description,
  label,
  asChild = false,
  className,
  children,
  ...props
}: PagerItemProps) {
  const labels = useLabels()
  const slots = pagerVariants({ direction })
  const isNext = direction === "next"
  const Arrow = isNext ? ArrowRight : ArrowLeft
  const Comp = asChild ? Slot.Root : "a"

  return (
    <Card variant="outline" interactive density="compact" asChild className={slots.item({ className })}>
      <Comp data-slot="pager-item" data-direction={direction} rel={isNext ? "next" : "prev"} {...props}>
        <Arrow aria-hidden weight="bold" data-slot="pager-arrow" className={slots.arrow()} />
        <span data-slot="pager-body" className={slots.body()}>
          <span data-slot="pager-label" className={slots.label()}>
            {label ?? (isNext ? labels.nextPage : labels.previousPage)}
          </span>
          <span data-slot="pager-title" className={slots.title()}>
            {title}
          </span>
          {description ? (
            <span data-slot="pager-description" className={slots.description()}>
              {description}
            </span>
          ) : null}
        </span>
        {asChild ? <Slot.Slottable>{children}</Slot.Slottable> : null}
      </Comp>
    </Card>
  )
}

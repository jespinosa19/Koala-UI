"use client"

import * as React from "react"
import { Accordion as AccordionPrimitive } from "radix-ui"
import { CaretDown, CaretRight } from "@/lib/icons"

import "@/lib/disclosure"
import { createContext } from "@/lib/create-context"
import { cn } from "@/lib/utils"
import { glideIndicator, glideMoving, useGlide } from "@/lib/glide"
import { tv, type VariantProps } from "@/lib/tv"

export const accordionVariants = tv({
  slots: {
    root: "w-full",
    glide: "",
    item: "",
    header: "flex",
    trigger: [
      "group/trigger flex flex-1 items-center justify-between gap-4 py-3 text-left text-sm font-medium text-foreground",
      "cursor-pointer outline-none",
      "transition-colors duration-fast ease-out",
      "hover:text-foreground/80",
      "focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background",
      "disabled:pointer-events-none disabled:opacity-50",
      "[&_svg]:pointer-events-none",
    ],
    icon: "size-4 shrink-0 text-muted-foreground",
    content: [
      "group/content flow-root text-sm text-body",
      "data-[state=open]:animate-disclosure-open data-[state=closed]:animate-disclosure-close",
    ],
    contentInner: [
      "pb-3 transition-[opacity,translate] duration-base ease-out motion-reduce-fade",
      "starting:-translate-y-1 starting:opacity-0",
      "group-data-[state=closed]/content:-translate-y-1 group-data-[state=closed]/content:opacity-0",
    ],
  },
  variants: {
    variant: {
      minimal: { item: "border-b border-border last:border-b-0" },
      ghost: {
        root: "group/accordion relative flex flex-col gap-0.5",
        glide: "rounded-xl bg-row-hover ease-smooth",
        item: "relative -mx-3 rounded-xl",
        trigger: [
          "rounded-xl px-3 text-body ease-smooth",
          "hover:text-foreground data-[state=open]:text-foreground",
          "group-has-[>[data-state=open]]/accordion:data-[state=closed]:text-muted-foreground",
          "group-has-[>[data-state=open]]/accordion:data-[state=closed]:hover:text-foreground",
        ],
        contentInner: "px-3",
      },
      card: {
        root: "rounded-xl text-card-foreground shadow-container relative inner-edge",
        item: "border-b border-border last:border-b-0",
      },
      separated: {
        root: "flex flex-col gap-3",
        item: "rounded-xl text-card-foreground shadow-container relative inner-edge",
      },
      pill: {
        root: "@container flex flex-col items-start gap-2",
        item: [
          "interpolate-size w-fit max-w-full rounded-2xl bg-foreground/6",
          "transition-[width,background-color] duration-slow ease-out motion-reduce-fade",
          "hover:bg-foreground/10",
          "data-[state=open]:w-full data-[state=open]:hover:bg-foreground/6",
        ],
        header: "rounded-[inherit]",
        trigger: [
          "rounded-[inherit] text-foreground hover:text-foreground",
          "transition-[color] duration-fast ease-out",
        ],
        content: "w-0 min-w-full data-[state]:[animation-duration:var(--duration-slow)]!",
        contentInner: "w-[100cqw]",
        icon: "size-6 rounded-full bg-foreground/10 p-1",
      },
      board: {
        root: "grid grid-cols-1 gap-3 sm:grid-cols-2",
        item: [
          "flex flex-col rounded-xl text-card-foreground shadow-container relative inner-edge",
          "transition-shadow duration-fast ease-out hover:shadow-sm",
          "has-[[data-slot=accordion-content]:not([hidden])]:col-span-full",
        ],
        header: "flex-1",
        trigger: "items-start",
        icon: "mt-1",
        contentInner: "max-w-3xl",
      },
    },
    iconPosition: {
      trailing: {},
      leading: { trigger: "justify-start gap-3" },
    },
    marker: {
      caret: { icon: "caret-turn group-data-[state=open]/trigger:rotate-180" },
      "caret-right": { icon: "caret-turn group-data-[state=open]/trigger:rotate-90" },
      plus: { icon: "" },
    },
    size: {
      md: {},
      lg: { trigger: "py-5 text-lg", icon: "size-5", contentInner: "pb-5 text-base" },
    },
  },
  compoundVariants: [
    { variant: ["card", "separated", "board"], className: { trigger: "px-4", contentInner: "px-4" } },
    { variant: "pill", className: { trigger: "gap-2.5 px-4 py-2.5", contentInner: "px-4 pb-3" } },
    { variant: "pill", size: "lg", className: { icon: "size-7" } },
    { variant: "ghost", className: { trigger: "py-2", contentInner: "pb-2.5" } },
    { variant: "ghost", size: "lg", className: { trigger: "py-2", contentInner: "pb-3" } },
  ],
  defaultVariants: {
    variant: "minimal",
    iconPosition: "trailing",
    marker: "caret",
    size: "md",
  },
})

type AccordionSlots = ReturnType<typeof accordionVariants>
type IconPosition = NonNullable<VariantProps<typeof accordionVariants>["iconPosition"]>
type Marker = NonNullable<VariantProps<typeof accordionVariants>["marker"]>
const [AccordionProvider, useAccordionContext] = createContext<{
  slots: AccordionSlots
  iconPosition: IconPosition
  marker: Marker
  glide: boolean
}>("Accordion")

export type AccordionProps = React.ComponentProps<typeof AccordionPrimitive.Root> &
  VariantProps<typeof accordionVariants>

export function Accordion({
  className,
  variant,
  iconPosition = "trailing",
  marker,
  size,
  ref,
  children,
  ...props
}: AccordionProps) {
  marker ??= variant === "pill" ? "plus" : "caret"
  const slots = accordionVariants({ variant, iconPosition, marker, size })
  const glides = variant === "ghost"
  const { ref: glideRef, containerProps, ...glide } = useGlide<HTMLDivElement>({ track: "pointer" })
  const rootRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      if (glides) glideRef(node)
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    },
    [glides, glideRef, ref],
  )
  return (
    <AccordionProvider slots={slots} iconPosition={iconPosition} marker={marker} glide={glides}>
      <AccordionPrimitive.Root
        data-slot="accordion"
        ref={rootRef}
        className={slots.root({ className })}
        {...(glides ? containerProps : {})}
        {...props}
      >
        {glides ? (
          <div
            aria-hidden
            data-slot="accordion-glide"
            style={glide.style}
            className={cn(
              glideIndicator,
              glide.animate && glideMoving,
              glide.visible ? "opacity-100" : "opacity-0",
              slots.glide(),
            )}
          />
        ) : null}
        {children}
      </AccordionPrimitive.Root>
    </AccordionProvider>
  )
}

export function AccordionItem({
  className,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  const { slots, glide } = useAccordionContext("AccordionItem")
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      data-glide={glide ? "" : undefined}
      className={slots.item({ className })}
      {...props}
    />
  )
}

function PlusMinus({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 256 256"
      fill="none"
      stroke="currentColor"
      strokeWidth={24}
      strokeLinecap="round"
      data-slot="accordion-icon"
      aria-hidden
      className={className}
    >
      <path d="M40 128h176" />
      <path d="M128 40v176" className="caret-turn origin-center transform-fill group-data-[state=open]/trigger:rotate-90" />
    </svg>
  )
}

export function AccordionTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  const { slots, iconPosition, marker } = useAccordionContext("AccordionTrigger")
  const icon =
    marker === "plus" ? (
      <PlusMinus className={slots.icon()} />
    ) : marker === "caret-right" ? (
      <CaretRight weight="bold" data-slot="accordion-icon" aria-hidden className={slots.icon()} />
    ) : (
      <CaretDown weight="bold" data-slot="accordion-icon" aria-hidden className={slots.icon()} />
    )
  return (
    <AccordionPrimitive.Header data-slot="accordion-header" className={slots.header()}>
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={slots.trigger({ className })}
        {...props}
      >
        {iconPosition === "leading" ? (
          <>
            {icon}
            {children}
          </>
        ) : (
          <>
            {children}
            {icon}
          </>
        )}
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

export function AccordionContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  const { slots } = useAccordionContext("AccordionContent")
  return (
    <AccordionPrimitive.Content data-slot="accordion-content" className={slots.content()} {...props}>
      <div className={slots.contentInner({ className })}>{children}</div>
    </AccordionPrimitive.Content>
  )
}

"use client"

import * as React from "react"
import { Slot } from "radix-ui"

import { tv, type VariantProps } from "@/lib/tv"
import {
  ArrowDown,
  ArrowFatUp,
  ArrowLeft,
  ArrowLineRight,
  ArrowRight,
  ArrowUp,
  Backspace,
  CaretUp,
  Command,
  KeyEnter,
  Option,
  type IconComponent,
} from "@/lib/icons"

const KEY_ICONS: Record<string, [IconComponent, string]> = {
  "⌘": [Command, "Command"],
  "⇧": [ArrowFatUp, "Shift"],
  "⌥": [Option, "Option"],
  "⌃": [CaretUp, "Control"],
  "↵": [KeyEnter, "Enter"],
  "⏎": [KeyEnter, "Enter"],
  "↩": [KeyEnter, "Enter"],
  "⌫": [Backspace, "Backspace"],
  "⇥": [ArrowLineRight, "Tab"],
  "↑": [ArrowUp, "Up"],
  "↓": [ArrowDown, "Down"],
  "←": [ArrowLeft, "Left"],
  "→": [ArrowRight, "Right"],
}

const KEY_GLYPHS = new RegExp(`([${Object.keys(KEY_ICONS).join("")}])`)

function drawKeys(children: React.ReactNode) {
  const text = Array.isArray(children) && children.every((c) => typeof c === "string" || typeof c === "number") ? children.join("") : children
  if (typeof text !== "string" || !KEY_GLYPHS.test(text)) return children
  return text.split(KEY_GLYPHS).filter(Boolean).map((part, i) => {
    const key = KEY_ICONS[part]
    if (!key) return <React.Fragment key={i}>{part}</React.Fragment>
    const [Icon, name] = key
    return (
      <React.Fragment key={i}>
        <Icon />
        <span className="sr-only">{name} </span>
      </React.Fragment>
    )
  })
}

export const kbdVariants = tv({
  base: [
    "inline-flex items-center justify-center shrink-0 whitespace-nowrap select-none",
    "border font-sans font-medium tabular-nums",
    "transition duration-fast ease-out",
  ],
  variants: {
    variant: {
      default: "border-transparent bg-foreground/8 text-muted-foreground",
      soft: "border-transparent bg-foreground/8 text-muted-foreground",
      outline: "border-input bg-transparent text-muted-foreground",
      solid: "border-transparent bg-foreground text-background shadow-xs",
      ghost: "border-transparent bg-transparent text-muted-foreground shadow-none",
    },
    size: {
      sm: "h-5 min-w-5 gap-0.5 px-1 text-xs rounded-[5px] [&>svg]:size-3",
      md: "h-6 min-w-6 gap-1 px-1.5 text-xs rounded-[6px] [&>svg]:size-3.5",
      lg: "h-7 min-w-7 gap-1 px-2 text-sm rounded-[7px] [&>svg]:size-4",
    },
  },
  compoundVariants: [
    {
      variant: "ghost",
      size: ["sm", "md", "lg"],
      class: "h-auto min-w-0 px-0",
    },
  ],
  defaultVariants: {
    variant: "default",
    size: "md",
  },
})

export interface KbdProps
  extends React.ComponentProps<"kbd">,
    VariantProps<typeof kbdVariants> {
  asChild?: boolean
}

export function Kbd({
  className,
  variant,
  size,
  asChild = false,
  children,
  ...props
}: KbdProps) {
  const Comp = asChild ? Slot.Root : "kbd"

  return (
    <Comp data-slot="kbd" role={props["aria-label"] ? "img" : undefined} className={kbdVariants({ variant, size, className })} {...props}>
      {asChild ? children : drawKeys(children)}
    </Comp>
  )
}

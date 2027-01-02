"use client"

import * as React from "react"
import { Switch as SwitchPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { tv } from "@/lib/tv"
import { useFieldContext } from "@/lib/field-context"
import { hitX } from "@/lib/hit-area"

export const switchVariants = tv({
  slots: {
    root: [
      "peer inline-flex shrink-0 cursor-pointer items-center rounded-full p-0.5",
      hitX,
      "transition-[color,background-color,box-shadow] duration-fast ease-out",
      "outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background",
      "bg-input shadow-key-pressed data-[state=checked]:bg-primary",
      "disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none",
    ],
    thumb: [
      "pointer-events-none block rounded-full bg-background shadow-key-thumb data-[disabled]:shadow-none",
      "transition-transform duration-fast ease-out",
      "data-[state=unchecked]:translate-x-0",
    ],
  },
  variants: {
    size: {
      sm: { root: "h-4 w-7", thumb: "size-3 data-[state=checked]:translate-x-3" },
      md: { root: "h-5 w-9", thumb: "size-4 data-[state=checked]:translate-x-4" },
    },
  },
  defaultVariants: {
    size: "md",
  },
})

export interface SwitchProps extends React.ComponentProps<typeof SwitchPrimitive.Root> {
  static?: boolean
  size?: "sm" | "md"
}

export function Switch({
  className,
  static: isStatic = false,
  size,
  id,
  disabled,
  onCheckedChange,
  "aria-describedby": ariaDescribedBy,
  ...props
}: SwitchProps) {
  const { root, thumb } = switchVariants({ size })
  const field = useFieldContext()
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      id={id ?? field?.id}
      disabled={disabled ?? field?.disabled}
      aria-describedby={ariaDescribedBy ?? field?.describedBy}
      className={root({ className: cn(isStatic && "active:scale-100", className) })}
      onCheckedChange={onCheckedChange}
      {...props}
    >
      <SwitchPrimitive.Thumb data-slot="switch-thumb" className={thumb()} />
    </SwitchPrimitive.Root>
  )
}

export interface SwitchIndicatorProps extends React.ComponentProps<"span"> {
  checked: boolean
  size?: "sm" | "md"
}

export function SwitchIndicator({ checked, size, className, ...props }: SwitchIndicatorProps) {
  const { root, thumb } = switchVariants({ size })
  const state = checked ? "checked" : "unchecked"
  return (
    <span
      aria-hidden
      data-slot="switch-indicator"
      data-state={state}
      className={root({ className: cn("pointer-events-none active:scale-100", className) })}
      {...props}
    >
      <span data-state={state} className={thumb()} />
    </span>
  )
}

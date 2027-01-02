"use client"

import * as React from "react"

import { tv, type VariantProps } from "@/lib/tv"
import { createContext } from "@/lib/create-context"
import { useControlSize, ControlSizeProvider } from "@/lib/surface"
import { useFieldContext } from "@/lib/field-context"

export const inputGroupVariants = tv({
  slots: {
    root: [
      "flex w-full items-stretch overflow-hidden",
      "border border-field-edge bg-[var(--surface,var(--background))]",
      "transition-[border-color,box-shadow] duration-fast ease-out",
      "focus-within:border-field-focus focus-within:focus-ring",

      "[&_[data-slot=input-root]]:h-auto [&_[data-slot=input-root]]:min-w-0 [&_[data-slot=input-root]]:w-auto [&_[data-slot=input-root]]:flex-1",
      "[&_[data-slot=input-root]]:rounded-none [&_[data-slot=input-root]]:border-0 [&_[data-slot=input-root]]:bg-transparent",
      "[&_[data-slot=input-root]:focus-within]:[box-shadow:none]",

      "[&_[data-slot=select-trigger]]:h-auto [&_[data-slot=select-trigger]]:w-auto [&_[data-slot=select-trigger]]:shrink-0",
      "[&_[data-slot=select-trigger]]:rounded-none [&_[data-slot=select-trigger]]:border-0 [&_[data-slot=select-trigger]]:bg-transparent [&_[data-slot=select-trigger]]:shadow-none",
      "[&_[data-slot=select-trigger]]:focus:ring-0 [&_[data-slot=select-trigger]]:focus:border-field-edge [&_[data-slot=select-trigger]]:focus-visible:[box-shadow:none] [&_[data-slot=select-trigger]]:active:scale-100",

      "[&_[data-slot=button]]:h-auto [&_[data-slot=button]]:rounded-none [&_[data-slot=button]]:shadow-none",
      "[&_[data-slot=button]]:focus-visible:ring-0 [&_[data-slot=button]]:focus-visible:ring-offset-0 [&_[data-slot=button]]:active:scale-100",

      "[&_:is([data-slot=select-trigger],[data-slot=button]):focus-visible]:outline-solid [&_:is([data-slot=select-trigger],[data-slot=button]):focus-visible]:outline-2 [&_:is([data-slot=select-trigger],[data-slot=button]):focus-visible]:-outline-offset-2 [&_:is([data-slot=select-trigger],[data-slot=button]):focus-visible]:outline-focus",
      "[&>:is([data-slot=select-trigger],[data-slot=button]):first-child]:rounded-l-[calc(var(--group-corner)-1px)] [&>:is([data-slot=select-trigger],[data-slot=button]):not(:has(~:not(select)))]:rounded-r-[calc(var(--group-corner)-1px)]",

      "[&>*:not(:first-child)]:!border-l [&>*:not(:first-child)]:border-field-edge",
    ],
    addon: [
      "flex shrink-0 items-center self-stretch",
      "text-muted-foreground",
      "select-none whitespace-nowrap font-medium",
      "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 pointer-coarse:[&_svg:not([class*='size-'])]:size-5",
    ],
  },
  variants: {
    size: {
      sm: {
        root: "h-control-sm [--group-corner:var(--radius-md)] rounded-(--group-corner) text-sm",
        addon: "gap-1 px-2.5 text-xs",
      },
      md: {
        root: "h-control-md [--group-corner:calc(var(--radius)*0.8333)] rounded-(--group-corner) text-sm",
        addon: "gap-1.5 px-3 text-sm",
      },
      lg: {
        root: "h-control-lg [--group-corner:calc(var(--radius)*0.9167)] rounded-(--group-corner) text-sm pointer-coarse:text-base",
        addon: "gap-1.5 px-3.5 text-sm",
      },
    },
    hasError: {
      true: {
        root: [
          "border-destructive",
          "focus-within:border-destructive focus-within:destructive-ring",
          "[&_:is([data-slot=select-trigger],[data-slot=button]):focus-visible]:outline-destructive",
        ],
      },
      false: {
        root: "has-[:is([data-slot=select-trigger],[data-slot=button]):focus-visible]:border-field-edge has-[:is([data-slot=select-trigger],[data-slot=button]):focus-visible]:[box-shadow:none]",
      },
    },
    disabled: {
      true: { root: "opacity-50 pointer-events-none select-none" },
    },
  },
  defaultVariants: {
    size: "md",
  },
})

type Size = NonNullable<VariantProps<typeof inputGroupVariants>["size"]>

interface InputGroupContextValue {
  size: Size
  hasError: boolean
  disabled: boolean
  slots: ReturnType<typeof inputGroupVariants>
}

const [InputGroupProvider, useInputGroupContext] =
  createContext<InputGroupContextValue>("InputGroup")

export interface InputGroupProps extends React.ComponentProps<"div"> {
  size?: Size
  hasError?: boolean
  disabled?: boolean
}

function InputGroup({
  size,
  hasError,
  disabled,
  className,
  children,
  ...props
}: InputGroupProps) {
  const field = useFieldContext()
  const resolvedError = hasError ?? field?.hasError ?? false
  const resolvedDisabled = disabled ?? field?.disabled ?? false
  const resolvedSize = useControlSize(size)
  const slots = inputGroupVariants({
    size: resolvedSize,
    hasError: resolvedError,
    disabled: resolvedDisabled,
  })
  return (
    <InputGroupProvider
      size={resolvedSize}
      hasError={resolvedError}
      disabled={resolvedDisabled}
      slots={slots}
    >
      <div
        data-slot="input-group"
        data-control-size={resolvedSize}
        data-disabled={resolvedDisabled || undefined}
        data-error={resolvedError || undefined}
        role="group"
        className={slots.root({ className })}
        {...props}
      >
        <ControlSizeProvider size={resolvedSize}>{children}</ControlSizeProvider>
      </div>
    </InputGroupProvider>
  )
}

export type InputGroupAddonProps = React.ComponentPropsWithoutRef<"span">

function InputGroupAddon({ className, ...props }: InputGroupAddonProps) {
  const { slots } = useInputGroupContext("InputGroupAddon")
  return (
    <span
      data-slot="input-group-addon"
      className={slots.addon({ className })}
      {...props}
    />
  )
}

export { InputGroup, InputGroupAddon }

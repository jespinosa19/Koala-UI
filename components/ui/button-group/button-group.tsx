"use client"

import * as React from "react"
import { Slot } from "radix-ui"

import { createContext } from "@/lib/create-context"
import { useButtonSize, type ControlSize } from "@/lib/surface"
import { cn } from "@/lib/utils"
import { tv, type VariantProps } from "@/lib/tv"
import { buttonIconSides, buttonVariants, type ButtonProps } from "@/components/ui/button"

declare const process: { env: { NODE_ENV?: string } }

export const buttonGroupVariants = tv({
  base: "inline-flex",
  variants: {
    attached: {
      true: [
        "[&>[data-slot=button-group-item]]:relative",
        "[&>[data-slot=button-group-item]:not(:first-child)]:rounded-l-none",
        "[&>[data-slot=button-group-item]:not(:last-child)]:rounded-r-none",
        "[&>[data-slot=button-group-item]:not(:first-child)]:border-l-0",
        "[&>[data-slot=button-group-item]:focus-visible]:z-10",
      ],
      false: "gap-1 has-[>[data-variant=ghost]]:gap-0.5",
    },
  },
  defaultVariants: { attached: true },
})

type GroupVariant = NonNullable<ButtonProps["variant"]>
type GroupSize = ControlSize | "xs"

interface ButtonGroupContextValue {
  variant: GroupVariant
  size?: GroupSize
  attached: boolean
}

const [ButtonGroupProvider, useButtonGroupContext] =
  createContext<ButtonGroupContextValue>("ButtonGroup")

export interface ButtonGroupProps
  extends React.ComponentProps<"div">,
    VariantProps<typeof buttonGroupVariants> {
  variant?: GroupVariant
  size?: GroupSize
}

export function ButtonGroup({
  className,
  variant = "outline",
  size,
  attached = true,
  children,
  ...props
}: ButtonGroupProps) {
  return (
    <ButtonGroupProvider
      variant={variant}
      size={size}
      attached={attached ?? true}
    >
      <div
        role="group"
        data-slot="button-group"
        className={buttonGroupVariants({ attached, className })}
        {...props}
      >
        {children}
      </div>
    </ButtonGroupProvider>
  )
}

export interface ButtonGroupItemProps extends React.ComponentProps<"button"> {
  variant?: GroupVariant
  size?: GroupSize
  iconOnly?: boolean
  asChild?: boolean
}

export function ButtonGroupItem({
  className,
  variant,
  size,
  iconOnly = false,
  asChild = false,
  ...props
}: ButtonGroupItemProps) {
  const ctx = useButtonGroupContext("ButtonGroupItem")
  const Comp = asChild ? Slot.Root : "button"

  const ariaLabel = props["aria-label"]
  const ariaLabelledby = props["aria-labelledby"]
  React.useEffect(() => {
    if (
      process.env.NODE_ENV !== "production" &&
      iconOnly &&
      !asChild &&
      !ariaLabel &&
      !ariaLabelledby
    ) {
      console.warn(
        "ButtonGroupItem: an `iconOnly` item has no accessible name. " +
          "Pass `aria-label` (or `aria-labelledby`) so screen readers can announce it.",
      )
    }
  }, [iconOnly, asChild, ariaLabel, ariaLabelledby])

  const buttonSize = useButtonSize(size ?? ctx.size)
  const resolvedSize: GroupSize = buttonSize === "xl" ? "lg" : buttonSize === "2xs" ? "xs" : buttonSize

  return (
    <Comp
      data-slot="button-group-item"
      data-variant={variant ?? ctx.variant}
      {...buttonIconSides(props.children, { asChild, iconOnly: !!iconOnly })}
      className={buttonVariants({
        variant: variant ?? ctx.variant,
        size: resolvedSize,
        iconOnly,
        className: cn("active:scale-100", className),
      })}
      {...props}
    />
  )
}

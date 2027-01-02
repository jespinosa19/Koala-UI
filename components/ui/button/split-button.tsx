"use client"

import * as React from "react"
import { CaretDown } from "@/lib/icons"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

import { Button, type ButtonProps } from "./button"

const OPEN_FILL: Partial<Record<NonNullable<ButtonProps["variant"]>, string>> = {
  primary: "data-[state=open]:bg-brand/90",
  secondary: "data-[state=open]:bg-secondary/80",
  neutral: "data-[state=open]:bg-foreground/85",
  outline: "data-[state=open]:bg-accent-active data-[state=open]:text-accent-foreground",
  ghost: "data-[state=open]:bg-accent-active data-[state=open]:text-accent-foreground",
  subtle: "data-[state=open]:bg-accent-active data-[state=open]:text-accent-foreground",
}

export interface SplitButtonProps extends Omit<ButtonProps, "children" | "iconOnly" | "asChild" | "tooltip"> {
  menu: React.ReactNode
  menuLabel?: string
  menuAlign?: React.ComponentProps<typeof DropdownMenuContent>["align"]
  menuClassName?: string
  asChild?: boolean
  fullWidth?: boolean
  children: React.ReactNode
}

export function SplitButton({
  children,
  menu,
  menuLabel = "More options",
  menuAlign = "end",
  menuClassName,
  variant,
  size,
  tone,
  disabled,
  type = "button",
  asChild = false,
  fullWidth = false,
  className,
  ...buttonProps
}: SplitButtonProps) {
  return (
    <div data-slot="split-button" className={fullWidth ? "flex w-full" : "inline-flex shrink-0"}>
      <Button
        {...buttonProps}
        data-slot="split-button-action"
        type={asChild ? undefined : type}
        asChild={asChild}
        variant={variant}
        size={size}
                tone={tone}
        disabled={disabled}
        className={cn(
          "relative grow rounded-r-none border-r-0 after:absolute after:right-0 after:top-1/4 after:h-1/2 after:w-px after:bg-current/20 after:content-['']",
          className,
        )}
      >
        {children}
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            data-slot="split-button-trigger"
            type="button"
            variant={variant}
            size={size}
                        tone={tone}
            iconOnly
            tooltip={false}
            aria-label={menuLabel}
            disabled={disabled}
            className={cn(
              "group/split-trigger rounded-l-none rounded-r-[var(--button-radius,var(--button-corner))] border-l-0",
              OPEN_FILL[variant ?? "primary"],
            )}
          >
            <CaretDown
              weight="bold"
              className={cn(
                "caret-turn-fast group-data-[state=open]/split-trigger:rotate-180",
                size === "2xs" ? "size-3" : size === "xl" ? "size-5" : "size-4",
              )}
            />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align={menuAlign} className={menuClassName}>
          {menu}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

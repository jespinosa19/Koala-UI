"use client"

import * as React from "react"
import { ContextMenu as ContextMenuPrimitive } from "radix-ui"
import { CaretRight, Check } from "@/lib/icons"

import { tv, type VariantProps } from "@/lib/tv"
import { cn } from "@/lib/utils"
import { usePhoneSubmenuOffset } from "@/lib/phone-submenu"
import { Kbd } from "@/components/ui/kbd"
import { SwitchIndicator } from "@/components/ui/switch"
import { withHint, type DropdownMenuItemHintProps } from "@/components/ui/dropdown-menu"

export const contextMenuVariants = tv({
  slots: {
    content: [
      "z-50 min-w-56 overflow-hidden rounded-lg bg-popover p-1 ring-1 ring-inset ring-popover-edge [--surface:var(--popover)]",
      "text-popover-foreground shadow-lg",
      "max-w-(--radix-context-menu-content-available-width) max-h-(--radix-context-menu-content-available-height) overflow-y-auto overscroll-contain",
      "origin-(--radix-popper-transform-origin)",
      "starting:opacity-0 starting:scale-97",
      "transition-[opacity,scale] duration-fast data-[state=closed]:duration-[calc(var(--duration-fast)*0.7)] ease-out motion-reduce-fade",
    ],
    item: [
      "relative flex min-h-control-sm cursor-pointer select-none items-center gap-2 rounded-[calc(var(--radius)*0.6667)] px-2 py-1 text-sm font-medium outline-none",
      "transition-colors duration-fast ease-out",
      "focus:bg-menu-highlight focus:text-accent-foreground",
      "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      "[&>svg]:text-muted-foreground [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_[data-slot=agent-mascot]]:size-5 [&_[data-slot=agent-mascot][data-contained]]:p-px",
    ],
    checkboxItem: [
      "relative flex min-h-control-sm cursor-pointer select-none items-center gap-2 rounded-[calc(var(--radius)*0.6667)] px-2 py-1 pr-8 text-sm font-medium outline-none",
      "transition-colors duration-fast ease-out",
      "focus:bg-menu-highlight focus:text-accent-foreground",
      "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      "[&>svg]:text-muted-foreground [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_[data-slot=agent-mascot]]:size-5 [&_[data-slot=agent-mascot][data-contained]]:p-px",
    ],
    radioItem: [
      "relative flex min-h-control-sm cursor-pointer select-none items-center gap-2 rounded-[calc(var(--radius)*0.6667)] px-2 py-1 pr-8 text-sm font-medium outline-none",
      "transition-colors duration-fast ease-out",
      "focus:bg-menu-highlight focus:text-accent-foreground",
      "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      "[&>svg]:text-muted-foreground [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_[data-slot=agent-mascot]]:size-5 [&_[data-slot=agent-mascot][data-contained]]:p-px",
    ],
    subTrigger: [
      "group flex min-h-control-sm cursor-pointer select-none items-center gap-2 rounded-[calc(var(--radius)*0.6667)] px-2 py-1 text-sm font-medium outline-none",
      "transition-colors duration-fast ease-out",
      "focus:bg-menu-highlight focus:text-accent-foreground",
      "data-[state=open]:bg-menu-highlight data-[state=open]:text-accent-foreground",
      "[&>svg]:text-muted-foreground [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_[data-slot=agent-mascot]]:size-5 [&_[data-slot=agent-mascot][data-contained]]:p-px",
    ],
    subContent: [
      "z-50 min-w-56 overflow-hidden rounded-lg bg-popover p-1 ring-1 ring-inset ring-popover-edge [--surface:var(--popover)]",
      "text-popover-foreground shadow-lg",
      "origin-(--radix-popper-transform-origin)",
      "starting:opacity-0 starting:scale-97",
      "data-[state=closed]:pointer-events-none data-[state=closed]:animate-presence-hold data-[state=closed]:opacity-0 data-[state=closed]:scale-97",
      "transition-[opacity,scale] duration-fast data-[state=closed]:duration-[calc(var(--duration-fast)*0.7)] ease-out motion-reduce-fade",
    ],
    itemIndicator: "absolute right-2 flex size-4 items-center justify-center text-foreground",
    label: "px-2 py-1 text-xs font-medium text-muted-foreground",
    separator: "-mx-1.75 my-1 h-px bg-border",
    subCaret: "ml-auto size-4 text-muted-foreground",
  },
  variants: {
    variant: {
      default: {},
      destructive: {
        item: "text-destructive focus:bg-destructive/10 focus:text-destructive [&>svg]:text-destructive",
      },
    },
    indicator: {
      check: {},
      switch: { checkboxItem: "pr-2" },
    },
  },
  defaultVariants: { variant: "default", indicator: "check" },
})

export const ContextMenu = ContextMenuPrimitive.Root
export const ContextMenuTrigger = ContextMenuPrimitive.Trigger
export const ContextMenuGroup = ContextMenuPrimitive.Group
export const ContextMenuRadioGroup = ContextMenuPrimitive.RadioGroup
export const ContextMenuSub = ContextMenuPrimitive.Sub
export const ContextMenuPortal = ContextMenuPrimitive.Portal

export type ContextMenuContentProps = React.ComponentProps<typeof ContextMenuPrimitive.Content>

export function ContextMenuContent({
  className,
  updatePositionStrategy = "always",
  collisionPadding = 8,
  children,
  ...props
}: ContextMenuContentProps) {
  const slots = contextMenuVariants()
  return (
    <ContextMenuPrimitive.Portal>
      <ContextMenuPrimitive.Content
        data-slot="context-menu-content"
        updatePositionStrategy={updatePositionStrategy}
        collisionPadding={collisionPadding}
        className={slots.content({ className })}
        {...props}
      >
        {children}
      </ContextMenuPrimitive.Content>
    </ContextMenuPrimitive.Portal>
  )
}

export interface ContextMenuItemProps
  extends React.ComponentProps<typeof ContextMenuPrimitive.Item>,
    Omit<VariantProps<typeof contextMenuVariants>, "indicator">,
    DropdownMenuItemHintProps {
  inset?: boolean
}

export function ContextMenuItem({
  className,
  inset,
  variant,
  tooltip,
  tooltipPlacement,
  ...props
}: ContextMenuItemProps) {
  const slots = contextMenuVariants({ variant })
  return withHint(
    <ContextMenuPrimitive.Item
      data-slot="context-menu-item"
      data-inset={inset || undefined}
      className={slots.item({ className: cn(inset && "pl-9", className) })}
      {...props}
    />,
    tooltip,
    tooltipPlacement,
  )
}

export interface ContextMenuCheckboxItemProps
  extends React.ComponentProps<typeof ContextMenuPrimitive.CheckboxItem>,
    Omit<VariantProps<typeof contextMenuVariants>, "variant" | "indicator"> {
  variant?: "check" | "switch"
  closeOnSelect?: boolean
}

export function ContextMenuCheckboxItem({
  className,
  children,
  checked,
  variant = "check",
  closeOnSelect = variant !== "switch",
  onSelect,
  ...props
}: ContextMenuCheckboxItemProps) {
  const slots = contextMenuVariants({ indicator: variant })
  return (
    <ContextMenuPrimitive.CheckboxItem
      data-slot="context-menu-checkbox-item"
      className={slots.checkboxItem({ className })}
      checked={checked}
      onSelect={(event) => {
        onSelect?.(event)
        if (!closeOnSelect) event.preventDefault()
      }}
      {...props}
    >
      {variant === "switch" ? (
        <>
          {children}
          <SwitchIndicator checked={checked === true} className="ml-auto" />
        </>
      ) : (
        <>
          <span className={slots.itemIndicator()}>
            <ContextMenuPrimitive.ItemIndicator>
              <Check weight="bold" className="size-4" />
            </ContextMenuPrimitive.ItemIndicator>
          </span>
          {children}
        </>
      )}
    </ContextMenuPrimitive.CheckboxItem>
  )
}

export type ContextMenuRadioItemProps = React.ComponentProps<typeof ContextMenuPrimitive.RadioItem>

export function ContextMenuRadioItem({
  className,
  children,
  ...props
}: ContextMenuRadioItemProps) {
  const slots = contextMenuVariants()
  return (
    <ContextMenuPrimitive.RadioItem
      data-slot="context-menu-radio-item"
      className={slots.radioItem({ className })}
      {...props}
    >
      <span className={slots.itemIndicator()}>
        <ContextMenuPrimitive.ItemIndicator>
          <Check weight="bold" className="size-4" />
        </ContextMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </ContextMenuPrimitive.RadioItem>
  )
}

export interface ContextMenuLabelProps
  extends React.ComponentProps<typeof ContextMenuPrimitive.Label> {
  inset?: boolean
}

export function ContextMenuLabel({ className, inset, ...props }: ContextMenuLabelProps) {
  const slots = contextMenuVariants()
  return (
    <ContextMenuPrimitive.Label
      data-slot="context-menu-label"
      className={slots.label({ className: cn(inset && "pl-9", className) })}
      {...props}
    />
  )
}

export function ContextMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof ContextMenuPrimitive.Separator>) {
  const slots = contextMenuVariants()
  return (
    <ContextMenuPrimitive.Separator
      data-slot="context-menu-separator"
      className={slots.separator({ className })}
      {...props}
    />
  )
}

export function ContextMenuShortcut({ className, ...props }: React.ComponentProps<typeof Kbd>) {
  return (
    <Kbd
      data-slot="context-menu-shortcut"
      size="sm"
      className={cn("ml-auto", className)}
      {...props}
    />
  )
}

export interface ContextMenuSubTriggerProps
  extends React.ComponentProps<typeof ContextMenuPrimitive.SubTrigger> {
  inset?: boolean
}

export function ContextMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: ContextMenuSubTriggerProps) {
  const slots = contextMenuVariants()
  return (
    <ContextMenuPrimitive.SubTrigger
      data-slot="context-menu-sub-trigger"
      className={slots.subTrigger({ className: cn(inset && "pl-9", className) })}
      {...props}
    >
      {children}
      <CaretRight weight="bold" className={slots.subCaret()} />
    </ContextMenuPrimitive.SubTrigger>
  )
}

export type ContextMenuSubContentProps = React.ComponentProps<typeof ContextMenuPrimitive.SubContent>

export function ContextMenuSubContent({
  className,
  children,
  ...props
}: ContextMenuSubContentProps) {
  const slots = contextMenuVariants()
  const sideOffset = usePhoneSubmenuOffset()
  return (
    <ContextMenuPrimitive.SubContent
      data-slot="context-menu-sub-content"
      collisionPadding={8}
      sideOffset={sideOffset}
      className={slots.subContent({ className })}
      {...props}
    >
      {children}
    </ContextMenuPrimitive.SubContent>
  )
}

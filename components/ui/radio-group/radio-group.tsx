"use client"

import * as React from "react"
import { RadioGroup as RadioGroupPrimitive } from "radix-ui"

import { createContext } from "@/lib/create-context"
import { tv, type VariantProps } from "@/lib/tv"
import { useFieldContext } from "@/lib/field-context"
import { hitBox, hitCoarse } from "@/lib/hit-area"

export const radioGroupVariants = tv({
  slots: {
    root: "grid gap-2.5",
    item: [
      "peer relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-field-edge border-t-key-edge-top bg-key-field shadow-key",
      hitCoarse,
      "transition-[color,background-color,border-color,box-shadow] duration-fast ease-out",
      "outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background",
      "data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:shadow-key-solid",
      "disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none!",
    ],
    indicator: [
      "flex items-center justify-center scale-50 opacity-0",
      "transition-[scale,opacity] duration-fast ease-out",
      "data-[state=checked]:scale-100 data-[state=checked]:opacity-100",
    ],
    dot: "rounded-full bg-primary-foreground",
    swatch: [
      "inline-flex shrink-0 cursor-pointer rounded-full",
      hitBox,
      "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:ring-1 after:ring-inset after:ring-black/10 dark:after:ring-white/15",
      "ring-offset-[3px] ring-offset-[var(--surface,var(--background))]",
      "transition-[box-shadow,scale] duration-fast ease-lift",
      "data-[state=unchecked]:hover:scale-110",
      "data-[state=checked]:ring-[1.5px] data-[state=checked]:ring-(--swatch)",
      "outline-none focus-visible:outline-2 focus-visible:outline-offset-[6px] focus-visible:outline-focus",
      "disabled:cursor-not-allowed disabled:opacity-40",
    ],
  },
  variants: {
    size: {
      sm: { item: "size-3.5", dot: "size-1.5", swatch: "size-6" },
      md: { item: "size-4", dot: "size-1.5", swatch: "size-8" },
    },
  },
  defaultVariants: {
    size: "md",
  },
})

type RadioGroupSlots = ReturnType<typeof radioGroupVariants>
const [RadioGroupProvider, useRadioGroupContext] =
  createContext<{ slots: RadioGroupSlots }>("RadioGroup")

export interface RadioGroupProps
  extends React.ComponentProps<typeof RadioGroupPrimitive.Root>,
    VariantProps<typeof radioGroupVariants> {}

export function RadioGroup({
  className,
  size,
  disabled,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  ...props
}: RadioGroupProps) {
  const slots = radioGroupVariants({ size })
  const field = useFieldContext()
  return (
    <RadioGroupProvider slots={slots}>
      <RadioGroupPrimitive.Root
        data-slot="radio-group"
        disabled={disabled ?? field?.disabled}
        aria-labelledby={ariaLabelledBy ?? field?.labelledBy}
        aria-describedby={ariaDescribedBy ?? field?.describedBy}
        aria-invalid={field?.hasError || undefined}
        className={slots.root({ className })}
        {...props}
      />
    </RadioGroupProvider>
  )
}

export type RadioGroupItemProps = React.ComponentProps<typeof RadioGroupPrimitive.Item>

export function RadioGroupItem({ className, ...props }: RadioGroupItemProps) {
  const { slots } = useRadioGroupContext("RadioGroupItem")
  return (
    <RadioGroupPrimitive.Item data-slot="radio-group-item" className={slots.item({ className })} {...props}>
      <RadioGroupPrimitive.Indicator
        forceMount
        data-slot="radio-group-indicator"
        className={slots.indicator()}
      >
        <span className={slots.dot()} />
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  )
}

export interface RadioSwatchProps
  extends Omit<React.ComponentProps<typeof RadioGroupPrimitive.Item>, "color" | "children"> {
  color: string
  label: string
}

export function RadioSwatch({ className, color, label, style, ...props }: RadioSwatchProps) {
  const { slots } = useRadioGroupContext("RadioSwatch")
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-swatch"
      aria-label={label}
      className={slots.swatch({ className })}
      style={{ backgroundColor: color, "--swatch": color, ...style } as React.CSSProperties}
      {...props}
    />
  )
}

export const radioCardVariants = tv({
  slots: {
    card: [
      "group relative flex w-full cursor-pointer items-start border border-input bg-transparent text-left text-card-foreground shadow-xs",
      "transition-[border-color,box-shadow] duration-fast ease-out",
      "outline-none data-[state=unchecked]:focus-visible:outline-solid data-[state=unchecked]:focus-visible:outline-2 data-[state=unchecked]:focus-visible:outline-offset-2 data-[state=unchecked]:focus-visible:outline-focus",
      "data-[state=unchecked]:hover:border-ring/50",
      "data-[state=checked]:selected-ring",
      "disabled:cursor-not-allowed disabled:opacity-50",
    ],
    icon: "shrink-0 text-muted-foreground",
    body: "flex min-w-0 flex-1 flex-col gap-1 break-words",
    title: "block text-sm font-medium leading-none text-foreground",
    description: "block text-pretty text-sm leading-snug text-muted-foreground",
    control:
      "relative -mt-px grid shrink-0 place-items-center self-start rounded-full border border-input bg-[var(--surface,var(--background))] transition-colors duration-fast ease-out group-data-[state=checked]:border-brand group-data-[state=checked]:bg-brand",
    dot: "rounded-full bg-brand-foreground scale-50 opacity-0 transition-[scale,opacity] duration-fast ease-out group-data-[state=checked]:scale-100 group-data-[state=checked]:opacity-100",
    action: [
      "-mt-px grid shrink-0 place-items-center self-start text-muted-foreground [&>svg]:size-4",
      "opacity-0 transition-opacity duration-fast ease-out",
      "group-hover:opacity-100 group-focus-visible:opacity-100 group-data-[state=checked]:opacity-100",
    ],
  },
  variants: {
    size: {
      sm: {
        card: "items-center gap-2.5 rounded-lg p-3 [&_[data-slot=radio-card-title]]:font-medium",
        icon: "mt-0 [&>svg]:size-4",
        control: "mt-0 size-3.5 self-center",
        dot: "size-1.5",
        action: "mt-0 self-center",
      },
      md: { card: "gap-3 rounded-xl p-4", icon: "flex h-3.5 items-center [&>svg]:size-4", control: "size-4", dot: "size-1.5" },
    },
    layout: {
      row: {},
      stack: {
        card: "flex-col items-stretch gap-4 [&_[data-slot=radio-card-title]]:text-base [&_[data-slot=radio-card-title]]:leading-snug",
        icon: "h-auto [&>svg]:size-6",
        control: "absolute top-4 right-4 mt-0",
        action: "absolute top-4 right-4 mt-0",
      },
    },
  },
  defaultVariants: {
    size: "md",
    layout: "row",
  },
})

export interface RadioCardProps
  extends Omit<React.ComponentProps<typeof RadioGroupPrimitive.Item>, "size">,
    VariantProps<typeof radioCardVariants> {
  icon?: React.ReactNode
  action?: React.ReactNode
}

export function RadioCard({ className, icon, action, size, layout, children, ...props }: RadioCardProps) {
  const { card, icon: iconSlot, body, control, dot, action: actionSlot } = radioCardVariants({ size, layout })
  return (
    <RadioGroupPrimitive.Item data-slot="radio-card" className={card({ className })} {...props}>
      {icon ? (
        <span data-slot="radio-card-icon" className={iconSlot()} aria-hidden>
          {icon}
        </span>
      ) : null}
      <span className={body()}>{children}</span>
      {action ? (
        <span data-slot="radio-card-action" className={actionSlot()} aria-hidden>
          {action}
        </span>
      ) : (
        <span data-slot="radio-card-control" className={control()} aria-hidden>
          <span className={dot()} />
        </span>
      )}
    </RadioGroupPrimitive.Item>
  )
}

export function RadioCardTitle({ className, ...props }: React.ComponentProps<"span">) {
  const { title } = radioCardVariants()
  return <span data-slot="radio-card-title" className={title({ className })} {...props} />
}

export function RadioCardDescription({ className, ...props }: React.ComponentProps<"span">) {
  const { description } = radioCardVariants()
  return (
    <span data-slot="radio-card-description" className={description({ className })} {...props} />
  )
}

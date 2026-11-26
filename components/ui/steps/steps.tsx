import * as React from "react"

import { tv, type VariantProps } from "@/lib/tv"

export const stepsVariants = tv({
  slots: {
    root: "flex min-w-0 list-none flex-col p-0 [counter-reset:koala-step]",
    step: [
      "relative min-w-0 scroll-mt-24 pb-(--steps-gap) pl-[calc(var(--steps-marker)+--spacing(3))] last:pb-0 [counter-increment:koala-step]",
      "before:absolute before:top-[calc(var(--steps-marker)+--spacing(1.5))] before:bottom-1.5 before:left-[calc(var(--steps-marker)/2)] before:w-0.5 before:-translate-x-1/2 before:rounded-full before:bg-foreground/10 last:before:hidden",
    ],
    marker: [
      "absolute top-0 left-0 inline-flex size-(--steps-marker) items-center justify-center rounded-full",
      "bg-foreground/8 text-xs leading-none font-medium text-foreground tabular-nums select-none",
      "before:content-[counter(koala-step)]",
    ],
    title: "text-(length:--steps-title) leading-(--steps-title-lh) font-medium text-balance text-foreground",
    content: "mt-2 flex min-w-0 flex-col gap-(--steps-stack) text-(length:--steps-text) leading-(--steps-leading) text-pretty text-body first:mt-0",
  },
  variants: {
    size: {
      sm: {
        root: "[--steps-gap:--spacing(6)] [--steps-marker:--spacing(5)] [--steps-stack:--spacing(3)] [--steps-title-lh:--spacing(5)] [--steps-title:var(--text-sm)] [--steps-text:var(--text-sm)] [--steps-leading:--spacing(5)]",
      },
      md: {
        root: "[--steps-gap:--spacing(8)] [--steps-marker:--spacing(6)] [--steps-stack:--spacing(4)] [--steps-title-lh:--spacing(6)] [--steps-title:var(--text-base)] [--steps-text:initial] [--steps-leading:initial]",
      },
    },
  },
  defaultVariants: { size: "md" },
})

export interface StepsProps extends React.ComponentProps<"ol">, VariantProps<typeof stepsVariants> {}

export function Steps({ size = "md", start, className, style, ...props }: StepsProps) {
  const counter = start === undefined ? undefined : { counterReset: `koala-step ${start - 1}` }
  return (
    <ol
      role="list"
      data-slot="steps"
      data-size={size}
      start={start}
      className={stepsVariants({ size }).root({ className })}
      style={counter ? { ...counter, ...style } : style}
      {...props}
    />
  )
}

export type StepProps = React.ComponentProps<"li">

export function Step({ className, children, ...props }: StepProps) {
  const slots = stepsVariants()
  return (
    <li data-slot="step" className={slots.step({ className })} {...props}>
      <span data-slot="step-marker" aria-hidden className={slots.marker()} />
      {children}
    </li>
  )
}

export interface StepTitleProps extends React.ComponentProps<"h3"> {
  as?: "h2" | "h3" | "h4" | "h5" | "h6" | "p"
}

export function StepTitle({ as: Comp = "h3", className, ...props }: StepTitleProps) {
  return <Comp data-slot="step-title" className={stepsVariants().title({ className })} {...props} />
}

export type StepContentProps = React.ComponentProps<"div">

export function StepContent({ className, ...props }: StepContentProps) {
  return <div data-slot="step-content" className={stepsVariants().content({ className })} {...props} />
}

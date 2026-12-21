"use client"

import type { ComponentProps, CSSProperties } from "react"

import { tv, type VariantProps } from "@/lib/tv"

export const spinnerVariants = tv({
  slots: {
    root: "shrink-0",
    track: "opacity-25",
    indicator: "",
    part: "origin-center transform-fill motion-reduce:animate-none",
  },
  variants: {
    variant: {
      ring: { root: "animate-spin motion-reduce:animate-none" },
      dots: { part: "animate-spinner-dots" },
      pulse: { part: "animate-spinner-pulse" },
      steps: { part: "animate-spinner-steps" },
      trace: { indicator: "animate-spinner-trace motion-reduce:animate-none", track: "opacity-20" },
      wave: { part: "animate-spinner-wave" },
    },
    size: {
      sm: { root: "size-3.5" },
      md: { root: "size-4" },
      lg: { root: "size-5" },
      xl: { root: "size-10" },
    },
  },
  defaultVariants: { variant: "ring" },
})

export interface SpinnerProps
  extends Omit<ComponentProps<"svg">, "children">,
    VariantProps<typeof spinnerVariants> {
  label?: string
}

const phase = (value: number) => ({ "--spinner-phase": value }) as CSSProperties

export function Spinner({ className, size, variant = "ring", label = "Loading", ...props }: SpinnerProps) {
  const hidden = props["aria-hidden"] === true || props["aria-hidden"] === "true"
  const { root, track, indicator, part } = spinnerVariants({ size, variant })

  return (
    <svg
      data-slot="spinner"
      data-variant={variant}
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.25}
      strokeLinecap="round"
      role={hidden ? undefined : "status"}
      aria-label={hidden ? undefined : label}
      aria-hidden={hidden || undefined}
      className={root({ className })}
      {...props}
    >
      {variant === "ring" && (
        <>
          <circle className={track()} cx="12" cy="12" r="9.25" />
          <circle className={indicator()} cx="12" cy="12" r="9.25" pathLength={100} strokeDasharray="25 100" />
        </>
      )}
      {variant === "dots" &&
        [4.5, 12, 19.5].map((cx, i) => (
          <circle key={cx} className={part()} style={phase(i / 8 - 1)} cx={cx} cy="12" r="2.25" fill="currentColor" stroke="none" />
        ))}
      {variant === "pulse" && (
        <>
          {[-1, -0.5].map((p) => (
            <circle key={p} className={part()} style={phase(p)} cx="12" cy="12" r="10" strokeWidth={1.75} />
          ))}
          <circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" />
        </>
      )}
      {variant === "steps" &&
        [0, 1, 2, 3].map((i) => (
          <circle
            key={i}
            className={part()}
            style={phase(i / 8 - 1)}
            cx="12"
            cy="12"
            r="9.25"
            pathLength={100}
            strokeDasharray="17 83"
            strokeDashoffset={-((79 + i * 25) % 100)}
          />
        ))}
      {variant === "trace" && (
        <>
          <rect className={track()} x="3" y="3" width="18" height="18" rx="5.5" />
          <rect className={indicator()} x="3" y="3" width="18" height="18" rx="5.5" pathLength={100} strokeDasharray="24 76" />
        </>
      )}
      {variant === "wave" &&
        [3.5, 7.75, 12, 16.25, 20.5].map((x, i) => (
          <line key={x} className={part()} style={phase(i / 10 - 1)} x1={x} y1="5" x2={x} y2="19" />
        ))}
    </svg>
  )
}

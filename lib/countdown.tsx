"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

const pad = (n: number) => n.toString().padStart(2, "0")

export function useCountdown(durationMs: number) {
  const [remaining, setRemaining] = React.useState(durationMs)

  React.useEffect(() => {
    const deadline = Date.now() + durationMs
    const id = window.setInterval(() => setRemaining(Math.max(0, deadline - Date.now())), 1000)
    return () => window.clearInterval(id)
  }, [durationMs])

  const total = Math.floor(remaining / 1000)
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  }
}

const TONES = {
  muted: { chip: "bg-muted text-foreground", value: "font-medium", unit: "text-muted-foreground" },
  current: { chip: "bg-current/10", value: "font-semibold", unit: "font-medium opacity-70" },
}

export interface CountdownProps extends Omit<React.ComponentProps<"span">, "children"> {
  durationMs: number
  tone?: keyof typeof TONES
}

export function Countdown({ durationMs, tone = "muted", className, ...props }: CountdownProps) {
  const { days, hours, minutes, seconds } = useCountdown(durationMs)
  const styles = TONES[tone]
  const units: Array<[number, string]> = [
    [days, "d"],
    [hours, "h"],
    [minutes, "m"],
    [seconds, "s"],
  ]

  return (
    <span
      role="timer"
      aria-label={`${days} days, ${hours} hours and ${minutes} minutes left`}
      className={cn("inline-flex items-center gap-1", className)}
      {...props}
    >
      {units.map(([value, unit]) => (
        <span
          key={unit}
          aria-hidden
          className={cn("inline-flex items-baseline gap-0.5 rounded-md px-1.5 py-1 leading-none", styles.chip)}
        >
          <span className={cn("text-sm tabular-nums", styles.value)}>{pad(value)}</span>
          <span className={cn("text-xs", styles.unit)}>{unit}</span>
        </span>
      ))}
    </span>
  )
}

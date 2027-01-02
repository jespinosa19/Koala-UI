import * as React from "react"

import { cubicBezier, duration, easingPoints } from "@/lib/motion"

type Curve = readonly [number, number, number, number]

type Reversible = { opposite: string; curve: Curve; opening: boolean; length?: number }

const EASE_IN: Curve = [0.42, 0, 1, 1]

const REVERSIBLE: Record<string, Reversible> = {
  "disclosure-open": { opposite: "disclosure-close", curve: easingPoints.fold, opening: true },
  "disclosure-close": { opposite: "disclosure-open", curve: easingPoints.fold, opening: false },
  "panel-in": { opposite: "panel-out", curve: easingPoints.drawer, opening: true, length: duration.base },
  "panel-out": { opposite: "panel-in", curve: EASE_IN, opening: false, length: duration.quick },
}

const curves = new Map<Curve, (x: number) => number>()
function progressOf(curve: Curve) {
  let fn = curves.get(curve)
  if (!fn) {
    fn = cubicBezier(curve)
    curves.set(curve, fn)
  }
  return fn
}

function openness(item: Reversible, x: number) {
  const value = progressOf(item.curve)(x)
  return item.opening ? value : 1 - value
}

function resumeFraction(from: Reversible, fraction: number, to: Reversible) {
  const target = openness(from, Math.min(Math.max(fraction, 0), 1))
  let low = 0
  let high = 1
  for (let i = 0; i < 24; i++) {
    const middle = (low + high) / 2
    const reached = openness(to, middle)
    if (to.opening ? reached < target : reached > target) low = middle
    else high = middle
  }
  return (low + high) / 2
}

/** Where the opposite tween must start so a panel reverses from the height it has reached. */
export function resumeTime(elapsed: number, length: number) {
  const open = REVERSIBLE["disclosure-open"]
  const close = REVERSIBLE["disclosure-close"]
  return resumeFraction(open, elapsed / length, close) * length
}

function resume(event: AnimationEvent) {
  const from = REVERSIBLE[event.animationName]
  if (!from || !(event.target instanceof Element)) return
  const next = event.target
    .getAnimations()
    .find((item) => item instanceof CSSAnimation && item.animationName === from.opposite)
  const length = next?.effect?.getComputedTiming().duration
  if (!next || typeof length !== "number" || length <= 0) return
  const to = REVERSIBLE[from.opposite]
  const fromLength = from.length ?? length
  next.currentTime = resumeFraction(from, (event.elapsedTime * 1000) / fromLength, to) * length
}

if (typeof document !== "undefined") document.addEventListener("animationcancel", resume, true)

/**
 * What sits inside a fold travels with it: it leaves ahead of the edge (up, blurred, faded) and
 * comes back the same way, as a transition, so a click halfway turns it around.
 */
export const foldBody = [
  "transition-[opacity,filter,translate] duration-fold ease-fold motion-reduce-fade",
  "data-live:starting:-translate-y-1.5 data-live:starting:opacity-0 data-live:starting:blur-xs",
  "[[data-state=closed]>&]:opacity-0 [[data-state=closed]>&]:duration-reduced [[data-state=closed]>&]:ease-out",
  "motion-safe:[[data-state=closed]>&]:-translate-y-1.5 motion-safe:[[data-state=closed]>&]:blur-xs",
]

/** False until the fold has been on screen once: one that starts open paints at rest. */
export function useFoldLive() {
  const [live, setLive] = React.useState(false)
  React.useEffect(() => {
    const frame = requestAnimationFrame(() => setLive(true))
    return () => cancelAnimationFrame(frame)
  }, [])
  return live
}

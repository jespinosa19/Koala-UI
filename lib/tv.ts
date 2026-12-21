import { createTV } from "tailwind-variants"

import { twMergeConfig } from "@/lib/utils"

const baseTv = createTV({ twMergeConfig })

const CACHE_LIMIT = 256

function cacheKey(props: Record<string, unknown> | undefined): string | null {
  if (!props) return ""
  let key = ""
  for (const name in props) {
    const value = props[name]
    if (value !== null && typeof value === "object") return null
    if (typeof value === "function") return null
    key += `${name}\u0000${typeof value === "string" ? value : String(value)}\u0001`
  }
  return key
}

/**
 * A recipe returns the same result for the same props. tailwind-variants builds a new slots object
 * on every call, so a root that hands `slots` to a Provider from `lib/create-context` broke its
 * memo on every render and re-rendered every part. Results are kept per props, so equal props give
 * the identical object (and the merged class string is computed once).
 */
function remember<C extends (props?: Record<string, unknown>) => unknown>(component: C): C {
  const cache = new Map<string, unknown>()
  const cached = ((props?: Record<string, unknown>) => {
    const key = cacheKey(props)
    if (key === null) return component(props)
    if (cache.has(key)) return cache.get(key)
    const result = component(props)
    if (cache.size >= CACHE_LIMIT) cache.clear()
    cache.set(key, result)
    return result
  }) as C
  return Object.assign(cached, component)
}

export const tv = ((...args: Parameters<typeof baseTv>) =>
  remember(baseTv(...args) as unknown as (props?: Record<string, unknown>) => unknown)) as unknown as typeof baseTv

export type { VariantProps } from "tailwind-variants"

/*
 * In-flow containers that read as a sheet laid on the ground (Card, Widget, Stat, Ranking in their
 * default and outline looks) paint the card step and declare it as the `--surface` their controls
 * sit on: white on the #fcfcfc light ground, one grey up in dark. Moonlight stays transparent, its
 * containers drawn by edge alone. The selector follows the nearest theme: under `.moonlight` (its
 * pinned `.dark` chrome included) unless a `.light` island re-pins it. The fill goes through a
 * variable so a consumer's `bg-*` still replaces it through tailwind-merge.
 */
export const inFlowFill =
  "bg-(--in-flow-fill) [--in-flow-fill:var(--card)] [--surface:var(--card)] [&:is(.moonlight_*):not(.moonlight_.light_*)]:[--in-flow-fill:transparent] [&:is(.moonlight_*):not(.moonlight_.light_*)]:[--surface:inherit]"

/** The surface half alone, for a container whose own paint is its hairlines (StatGroup's `bg-border`). */
export const inFlowSurface =
  "[--surface:var(--card)] [&:is(.moonlight_*):not(.moonlight_.light_*)]:[--surface:inherit]"

"use client"

import * as React from "react"

let observer: IntersectionObserver | null = null

function shared() {
  return (observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) entry.target.toggleAttribute("data-offscreen", !entry.isIntersecting)
    },
    { rootMargin: "120px" },
  ))
}

/**
 * Whether the browser is skipping this element's rendering (it sits under `content-visibility`). Reading its
 * box would force the very layout being saved; a ResizeObserver reports it once it does render.
 */
export function isSkipped(node: Element) {
  return node.checkVisibility?.({ contentVisibilityAuto: true }) === false && node.getClientRects().length === 0
}

/** Marks an element `data-offscreen` while it is out of view, without a render, so its ambient loops can pause. */
export function useOffscreen<T extends Element>(ref: React.RefObject<T | null>) {
  React.useEffect(() => {
    const node = ref.current
    if (!node || typeof IntersectionObserver === "undefined") return
    const io = shared()
    io.observe(node)
    return () => {
      io.unobserve(node)
      node.removeAttribute("data-offscreen")
    }
  }, [ref])
}

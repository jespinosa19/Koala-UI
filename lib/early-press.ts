"use client"

import * as React from "react"

/**
 * A modal Radix layer blocks the page as it mounts but starts listening for outside presses a task
 * later, so a press in between reaches nobody. This holds that press and hands it over once the
 * layer listens: a second click on the trigger closes a menu that is still opening.
 */
export function EarlyPress({ contentRef }: { contentRef: React.RefObject<HTMLElement | null> }) {
  React.useLayoutEffect(() => {
    let held: PointerEvent | null = null
    let timer: ReturnType<typeof setTimeout> | undefined
    const hold = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (document.body.style.pointerEvents !== "none" || contentRef.current?.contains(target)) return
      held ??= event
    }
    const handOver = () => {
      document.removeEventListener("pointerdown", hold, true)
      if (!held?.target || contentRef.current?.dataset.state !== "open") return
      held.target.dispatchEvent(new PointerEvent("pointerdown", held))
    }
    document.addEventListener("pointerdown", hold, true)
    timer = setTimeout(() => {
      timer = setTimeout(handOver, 0)
    }, 0)
    return () => {
      clearTimeout(timer)
      document.removeEventListener("pointerdown", hold, true)
    }
  }, [contentRef])
  return null
}

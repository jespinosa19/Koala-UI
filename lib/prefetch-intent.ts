"use client"

import * as React from "react"

const REST = 120

type LinkHandlers = Pick<
  React.ComponentProps<"a">,
  "onPointerEnter" | "onPointerLeave" | "onPointerDown" | "onFocus" | "onBlur" | "onTouchStart"
>

/**
 * Handlers that prefetch a route once the pointer or the focus rests on its link, never for one
 * crossed on the way: a prefetched page is parsed on the main thread, which drops frames of the
 * hover under it. A press or a touch does not wait. The link's own handlers still run.
 */
export function usePrefetchIntent(prefetch: () => void, own: LinkHandlers = {}): Required<LinkHandlers> {
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  const cancel = () => clearTimeout(timer.current)
  const now = () => {
    cancel()
    prefetch()
  }
  const rest = () => {
    cancel()
    timer.current = setTimeout(prefetch, REST)
  }
  return {
    onPointerEnter: (event) => {
      rest()
      own.onPointerEnter?.(event)
    },
    onPointerLeave: (event) => {
      cancel()
      own.onPointerLeave?.(event)
    },
    onPointerDown: (event) => {
      now()
      own.onPointerDown?.(event)
    },
    onFocus: (event) => {
      rest()
      own.onFocus?.(event)
    },
    onBlur: (event) => {
      cancel()
      own.onBlur?.(event)
    },
    onTouchStart: (event) => {
      now()
      own.onTouchStart?.(event)
    },
  }
}

"use client"

import * as React from "react"

import { listMoveFor, moveIndex } from "@/lib/listbox"

export interface UseRovingFocusOptions {
  /** Off leaves every item in the tab order and ignores the keys. */
  enabled?: boolean
  /** Selector for the items that take part. Exclude disabled ones in the selector. */
  item: string
  /** Arrow keys wrap from the last item to the first and back. */
  loop?: boolean
  /** The arrows that move: Up/Down, or Left/Right (swapped in right-to-left text). */
  orientation?: "vertical" | "horizontal"
  /** The item that holds the tab stop when none has been focused yet. */
  initial?: (items: HTMLElement[]) => HTMLElement | undefined
}

const HORIZONTAL: Record<string, string> = { ArrowRight: "ArrowDown", ArrowLeft: "ArrowUp" }

/**
 * One tab stop for a group: Tab enters and leaves it, the arrows (and Home, End, PageUp,
 * PageDown) move between items. The stop remembers the last item focused. When that item is
 * removed, the stop and focus go to the item now in its place, so deleting a row keeps the
 * keyboard where it was.
 */
export function useRovingFocus({ enabled = true, item, loop = false, orientation = "vertical", initial }: UseRovingFocusOptions) {
  const groupRef = React.useRef<HTMLElement | null>(null)
  const last = React.useRef<{ el: HTMLElement | null; index: number }>({ el: null, index: 0 })
  const initialRef = React.useRef(initial)
  React.useLayoutEffect(() => {
    initialRef.current = initial
  })

  const itemsOf = React.useCallback(
    () => (groupRef.current ? Array.from(groupRef.current.querySelectorAll<HTMLElement>(item)) : []),
    [item],
  )

  React.useLayoutEffect(() => {
    if (!enabled) return
    const items = itemsOf()
    if (!items.length) return
    const lost = last.current.el && !last.current.el.isConnected
    const focused = items.find((el) => el === document.activeElement)
    let stop = focused ?? (lost ? undefined : items.find((el) => el === last.current.el))
    if (!stop && lost) {
      stop = items[Math.min(last.current.index, items.length - 1)]
      if (document.activeElement === document.body || document.activeElement === null) stop.focus()
    }
    stop ??= initialRef.current?.(items) ?? items[0]
    for (const el of items) el.tabIndex = el === stop ? 0 : -1
    last.current = { el: stop, index: items.indexOf(stop) }
  })

  const onFocus = React.useCallback(
    (event: React.FocusEvent<HTMLElement>) => {
      if (!enabled) return
      const target = event.target as HTMLElement
      if (!target.matches(item)) return
      const items = itemsOf()
      for (const el of items) el.tabIndex = el === target ? 0 : -1
      last.current = { el: target, index: items.indexOf(target) }
    },
    [enabled, item, itemsOf],
  )

  const onKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLElement>) => {
      if (!enabled || event.altKey || event.metaKey || event.ctrlKey) return
      const target = event.target as HTMLElement
      if (!target.matches(item)) return
      let key = event.key
      if (orientation === "horizontal") {
        if (key === "ArrowDown" || key === "ArrowUp") return
        const rtl = getComputedStyle(target).direction === "rtl"
        const mapped = HORIZONTAL[key]
        if (mapped) key = rtl ? (mapped === "ArrowDown" ? "ArrowUp" : "ArrowDown") : mapped
      } else if (key === "ArrowLeft" || key === "ArrowRight") return
      const { isComposing, keyCode } = event.nativeEvent
      const to = listMoveFor({ key, isComposing, keyCode, altKey: false, metaKey: false })
      if (!to) return
      const items = itemsOf()
      event.preventDefault()
      items[moveIndex(items.indexOf(target), items.length, to, { loop })]?.focus()
    },
    [enabled, item, itemsOf, orientation, loop],
  )

  const ref = React.useCallback((node: HTMLElement | null) => {
    groupRef.current = node
  }, [])

  return { ref, onFocus, onKeyDown }
}

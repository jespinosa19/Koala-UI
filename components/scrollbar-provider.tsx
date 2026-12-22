"use client"

import * as React from "react"

export const SCROLLBARS = ["native", "mac", "windows", "hidden"] as const
export type Scrollbar = (typeof SCROLLBARS)[number]

export const SCROLL_LOCKS = ["lock", "free"] as const
export type ScrollLock = (typeof SCROLL_LOCKS)[number]

export const DEFAULT_SCROLLBAR: Scrollbar = "native"
export const DEFAULT_SCROLL_LOCK: ScrollLock = "lock"

export const SCROLLBAR_STORAGE_KEY = "koala-scrollbar"
export const SCROLL_LOCK_STORAGE_KEY = "koala-scroll-lock"

export const SCROLLBAR_META: Record<Scrollbar, { label: string; description: string }> = {
  native: { label: "Native", description: "The browser's own bar, whatever the platform draws." },
  mac: { label: "macOS", description: "Overlay pill that shows while you scroll and hides at rest." },
  windows: { label: "Windows", description: "Fluent line that opens into a thumb, track and arrows on hover." },
  hidden: { label: "Hidden", description: "No bar at all. Wheel, touch, drag and keyboard still scroll." },
}

export const SCROLL_LOCK_META: Record<ScrollLock, { label: string; description: string }> = {
  lock: { label: "Lock", description: "The page freezes under a dialog and nothing shifts sideways." },
  free: { label: "Free", description: "The page keeps scrolling under a dialog." },
}

const MAC_HIDE_DELAY = 900

const LAYER_SELECTOR = [
  "[role=dialog]",
  "[role=alertdialog]",
  "[role=menu]",
  "[role=listbox]",
  "[data-radix-popper-content-wrapper]",
  "[data-vaul-drawer]",
].join(",")

interface ScrollbarContextValue {
  scrollbar: Scrollbar
  setScrollbar: (scrollbar: Scrollbar) => void
  scrollLock: ScrollLock
  setScrollLock: (lock: ScrollLock) => void
  resetScrollbar: () => void
}

const ScrollbarContext = React.createContext<ScrollbarContextValue | null>(null)

function persist(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {}
}

function useScrollActivity(enabled: boolean) {
  React.useEffect(() => {
    if (!enabled) return
    const timers = new Map<Element, number>()
    const onScroll = (event: Event) => {
      const el = event.target instanceof Element ? event.target : document.documentElement
      el.setAttribute("data-scrolling", "")
      window.clearTimeout(timers.get(el))
      timers.set(
        el,
        window.setTimeout(() => {
          el.removeAttribute("data-scrolling")
          timers.delete(el)
        }, MAC_HIDE_DELAY),
      )
    }
    document.addEventListener("scroll", onScroll, { capture: true, passive: true })
    return () => {
      document.removeEventListener("scroll", onScroll, { capture: true })
      timers.forEach((id, el) => {
        window.clearTimeout(id)
        el.removeAttribute("data-scrolling")
      })
    }
  }, [enabled])
}

function useFreeScroll(enabled: boolean) {
  React.useEffect(() => {
    if (!enabled) return
    const onGesture = (event: Event) => {
      if (!document.body.hasAttribute("data-scroll-locked")) return
      const target = event.target
      if (target instanceof Element && target.closest(LAYER_SELECTOR)) return
      event.stopPropagation()
    }
    const options = { capture: true, passive: true } as const
    window.addEventListener("wheel", onGesture, options)
    window.addEventListener("touchmove", onGesture, options)
    return () => {
      window.removeEventListener("wheel", onGesture, options)
      window.removeEventListener("touchmove", onGesture, options)
    }
  }, [enabled])
}

export function ScrollbarProvider({ children }: { children: React.ReactNode }) {
  const [scrollbar, setScrollbarState] = React.useState<Scrollbar>(DEFAULT_SCROLLBAR)
  const [scrollLock, setScrollLockState] = React.useState<ScrollLock>(DEFAULT_SCROLL_LOCK)

  React.useEffect(() => {
    const { scrollbar: bar, scrollLock: lock } = document.documentElement.dataset
    if (bar && (SCROLLBARS as readonly string[]).includes(bar)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setScrollbarState(bar as Scrollbar)
    }
    if (lock && (SCROLL_LOCKS as readonly string[]).includes(lock)) {
      setScrollLockState(lock as ScrollLock)
    }
  }, [])

  const setScrollbar = React.useCallback((next: Scrollbar) => {
    setScrollbarState(next)
    document.documentElement.dataset.scrollbar = next
    persist(SCROLLBAR_STORAGE_KEY, next)
  }, [])

  const setScrollLock = React.useCallback((next: ScrollLock) => {
    setScrollLockState(next)
    document.documentElement.dataset.scrollLock = next
    persist(SCROLL_LOCK_STORAGE_KEY, next)
  }, [])

  const resetScrollbar = React.useCallback(() => {
    setScrollbarState(DEFAULT_SCROLLBAR)
    setScrollLockState(DEFAULT_SCROLL_LOCK)
    delete document.documentElement.dataset.scrollbar
    delete document.documentElement.dataset.scrollLock
    persist(SCROLLBAR_STORAGE_KEY, null)
    persist(SCROLL_LOCK_STORAGE_KEY, null)
  }, [])

  useScrollActivity(scrollbar === "mac")
  useFreeScroll(scrollLock === "free")

  const value = React.useMemo(
    () => ({ scrollbar, setScrollbar, scrollLock, setScrollLock, resetScrollbar }),
    [scrollbar, setScrollbar, scrollLock, setScrollLock, resetScrollbar],
  )

  return <ScrollbarContext.Provider value={value}>{children}</ScrollbarContext.Provider>
}

export function useScrollbar() {
  const ctx = React.useContext(ScrollbarContext)
  if (!ctx) {
    throw new Error("useScrollbar must be used within a ScrollbarProvider")
  }
  return ctx
}

"use client"

import * as React from "react"
import { createPortal } from "react-dom"

import { tv } from "@/lib/tv"
import { duration, easing, prefersReducedMotion } from "@/lib/motion"
import { Link, type LinkProps } from "@/components/ui/link"

export const tooltipVariants = tv({
  base: [
    "flex",
    "max-w-xs text-xs text-pretty select-none",
    "origin-(--tooltip-origin) transition-[opacity,scale] duration-fast ease-out motion-reduce-fade",
    "data-[state=hidden]:opacity-0 data-[state=hidden]:scale-90 motion-reduce:data-[state=hidden]:scale-100",
    "data-[state=visible]:opacity-100 data-[state=visible]:scale-100",
    "data-[state=exit]:opacity-0 data-[state=exit]:transition-[opacity] data-[state=exit]:duration-reduced",
    "data-[motion=instant]:transition-none",
  ],
  variants: {
    variant: {
      text: "items-center justify-center gap-1.5 rounded-sm bg-tooltip px-1.5 py-0.5 font-medium text-tooltip-foreground shadow-md ring-1 ring-tooltip-edge [--surface:var(--tooltip)] [&_[data-slot=kbd]]:h-4 [&_[data-slot=kbd]]:min-w-4 [&_[data-slot=kbd]]:rounded-[4px]",
      graph: "flex-col items-start gap-2 rounded-lg border border-tooltip-edge bg-tooltip px-3 py-2 text-left text-tooltip-foreground shadow-lg [--surface:var(--tooltip)]",
    },
  },
  defaultVariants: {
    variant: "text",
  },
})

type Side = "top" | "bottom" | "left" | "right"
type Align = "start" | "end"
export type TooltipPlacement = Side | `${Side}-${Align}` | "auto" | `auto-${Align}`
export type TooltipResolvedPlacement = Side | `${Side}-${Align}`
export type TooltipOffset = [number, number]
export type TooltipTouch = boolean | "hold"

const COLD_DELAY = 500
const GROUP_DELAY = 850
const SKIP_DELAY = 300
const INTERACTIVE_CLOSE_DELAY = 80
const HOLD_DELAY = 500
const TOUCH_WINDOW = 800
const VIEWPORT_PADDING = 8
const OFFSET: TooltipOffset = [0, 6]

type Rect = { left: number; top: number; width: number; height: number }
type Size = { width: number; height: number }
type Point = { x: number; y: number }

const SIDES: Side[] = ["top", "bottom", "right", "left"]
const OPPOSITE: Record<Side, Side> = { top: "bottom", bottom: "top", left: "right", right: "left" }

function isVertical(side: Side) {
  return side === "top" || side === "bottom"
}

function spaceOn(side: Side, ref: Rect, viewport: Size) {
  if (side === "top") return ref.top
  if (side === "bottom") return viewport.height - ref.top - ref.height
  if (side === "left") return ref.left
  return viewport.width - ref.left - ref.width
}

function pointFor(side: Side, align: Align | undefined, ref: Rect, floating: Size, [skid, distance]: TooltipOffset): Point {
  if (isVertical(side)) {
    const x =
      align === "start"
        ? ref.left
        : align === "end"
          ? ref.left + ref.width - floating.width
          : ref.left + ref.width / 2 - floating.width / 2
    const y = side === "top" ? ref.top - floating.height - distance : ref.top + ref.height + distance
    return { x: x + skid, y }
  }
  const y =
    align === "start"
      ? ref.top
      : align === "end"
        ? ref.top + ref.height - floating.height
        : ref.top + ref.height / 2 - floating.height / 2
  const x = side === "left" ? ref.left - floating.width - distance : ref.left + ref.width + distance
  return { x, y: y + skid }
}

function overflowOn(side: Side, { x, y }: Point, floating: Size, viewport: Size, padding: number) {
  if (side === "top") return padding - y
  if (side === "bottom") return y + floating.height - (viewport.height - padding)
  if (side === "left") return padding - x
  return x + floating.width - (viewport.width - padding)
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(value, max))
}

export function computeTooltipPosition({
  reference,
  floating,
  viewport,
  placement = "top",
  offset = OFFSET,
  padding = VIEWPORT_PADDING,
  altAxis = false,
}: {
  reference: Rect
  floating: Size
  viewport: Size
  placement?: TooltipPlacement
  offset?: TooltipOffset
  padding?: number
  altAxis?: boolean
}): Point & { placement: TooltipResolvedPlacement } {
  const [wanted, align] = placement.split("-") as [Side | "auto", Align | undefined]
  let side: Side =
    wanted === "auto"
      ? SIDES.reduce((best, next) => (spaceOn(next, reference, viewport) > spaceOn(best, reference, viewport) ? next : best))
      : wanted
  let point = pointFor(side, align, reference, floating, offset)
  if (overflowOn(side, point, floating, viewport, padding) > 0) {
    const flipped = OPPOSITE[side]
    const other = pointFor(flipped, align, reference, floating, offset)
    if (overflowOn(flipped, other, floating, viewport, padding) <= 0) {
      side = flipped
      point = other
    }
  }
  let { x, y } = point
  if (isVertical(side)) {
    x = clamp(x, padding, viewport.width - floating.width - padding)
    x = Math.min(Math.max(x, reference.left - floating.width), reference.left + reference.width)
    if (altAxis) y = clamp(y, padding, viewport.height - floating.height - padding)
  } else {
    y = clamp(y, padding, viewport.height - floating.height - padding)
    y = Math.min(Math.max(y, reference.top - floating.height), reference.top + reference.height)
    if (altAxis) x = clamp(x, padding, viewport.width - floating.width - padding)
  }
  return {
    x: Math.round(x),
    y: Math.round(y),
    placement: (align ? `${side}-${align}` : side) as TooltipResolvedPlacement,
  }
}

const input = { pointer: false, key: false, touchAt: Number.NEGATIVE_INFINITY, watching: false }

function watchInput() {
  if (input.watching || typeof document === "undefined") return
  input.watching = true
  const onPress = (event: Event) => {
    input.pointer = true
    input.key = false
    if (event.type.startsWith("touch") || (event as PointerEvent).pointerType === "touch") input.touchAt = performance.now()
  }
  const onRelease = (event: Event) => {
    if (event.type.startsWith("touch") || (event as PointerEvent).pointerType === "touch") input.touchAt = performance.now()
  }
  document.addEventListener("pointerdown", onPress, true)
  document.addEventListener("mousedown", onPress, true)
  document.addEventListener("touchstart", onPress, { capture: true, passive: true })
  document.addEventListener("pointerup", onRelease, true)
  document.addEventListener("touchend", onRelease, { capture: true, passive: true })
  document.addEventListener(
    "keydown",
    () => {
      input.pointer = false
      input.key = true
    },
    true,
  )
}

function fromTouch() {
  return performance.now() - input.touchAt < TOUCH_WINDOW
}

function modalDialogs(): Element[] {
  try {
    return Array.from(document.querySelectorAll("dialog:modal"))
  } catch {
    return []
  }
}

function mountPoint(): Element {
  return document.fullscreenElement ?? modalDialogs().at(-1) ?? document.body
}

type GroupVisit = { since: number; until: number }

type ControllerProps = {
  placement: TooltipPlacement
  offset: TooltipOffset
  altAxis: boolean
  interactive: boolean
  trigger: string
  hideOnClick: boolean
  touch: TooltipTouch
  delay: number
  closeDelay: number
  skipDelay: number
  covered?: () => boolean
  instant: boolean
  visit?: GroupVisit
  describedBy?: string
}

const MANUAL: ControllerProps = {
  placement: "top",
  offset: OFFSET,
  altAxis: false,
  interactive: false,
  trigger: "manual",
  hideOnClick: false,
  touch: false,
  delay: 0,
  closeDelay: 0,
  skipDelay: SKIP_DELAY,
  instant: false,
}

class TooltipController {
  private root?: HTMLDivElement
  private wantsContent = false
  private presented = false
  props: ControllerProps
  placement: TooltipResolvedPlacement = "top"
  visible = false
  mounted = false
  enabled = true
  hover = false
  warm = false
  replaced = false
  cancelExit?: () => void
  private showTimer = 0
  private hideTimer = 0
  private frame = 0
  private origin: Point = { x: 0, y: 0 }
  private pointerFocus?: Element
  private keyboardFocus = false
  private pointerInside = false
  private suppressed = false
  private bound: Array<() => void> = []
  private openBound: Array<() => void> = []
  private popperBound: Array<() => void> = []

  private readonly reference: HTMLElement | null
  readonly rect: () => Rect
  private onContent?: (popper: HTMLDivElement | null) => void

  constructor(
    reference: HTMLElement | null,
    rect: () => Rect,
    props: ControllerProps,
    onContent?: (popper: HTMLDivElement | null) => void,
  ) {
    this.reference = reference
    this.rect = rect
    this.onContent = onContent
    this.props = props
    this.bind()
  }

  get popper() {
    if (!this.root) {
      const root = document.createElement("div")
      root.setAttribute("data-tooltip-root", "")
      Object.assign(root.style, {
        position: "fixed",
        left: "0px",
        top: "0px",
        zIndex: "9999",
        transform: "translate(0px, 0px)",
        pointerEvents: this.props.interactive ? "" : "none",
      })
      this.root = root
      this.bindPopper()
    }
    return this.root
  }

  get box() {
    return (this.root?.firstElementChild as HTMLElement | null) ?? null
  }

  contentReady() {
    if (this.visible && !this.presented && this.box) this.present()
  }

  setProps(next: Partial<ControllerProps>) {
    const rebind = (["trigger", "hideOnClick", "touch", "interactive"] as const).some(
      (key) => key in next && next[key] !== this.props[key],
    )
    this.props = { ...this.props, ...next }
    if (rebind) this.bind()
    this.update()
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled
    if (!enabled) this.hide()
  }

  show() {
    window.clearTimeout(this.showTimer)
    window.clearTimeout(this.hideTimer)
    if (!this.enabled || this.visible || this.props.covered?.()) return
    const focused = this.pointerFocus
    this.pointerFocus = undefined
    if (focused && !focused.matches(":hover")) return
    this.visible = true
    if (!this.wantsContent) {
      this.wantsContent = true
      this.onContent?.(this.popper)
    }
    if (this.box) this.present()
  }

  private present() {
    this.presented = true
    if (!this.mounted) this.mount()
    this.update()
    handleMount(this)
  }

  hide() {
    window.clearTimeout(this.showTimer)
    window.clearTimeout(this.hideTimer)
    if (!this.visible) return
    this.visible = false
    if (!this.presented) {
      this.unmount()
      return
    }
    this.presented = false
    handleHide(this)
  }

  unmount() {
    this.cancelExit?.()
    this.cancelExit = undefined
    this.presented = false
    if (this.mounted) {
      this.mounted = false
      window.cancelAnimationFrame(this.frame)
      this.openBound.forEach((off) => off())
      this.openBound = []
      this.describe(false)
      this.root?.remove()
    }
    if (this.wantsContent && !this.visible) {
      this.wantsContent = false
      this.onContent?.(null)
    }
  }

  destroy() {
    window.clearTimeout(this.showTimer)
    window.clearTimeout(this.hideTimer)
    this.bound.forEach((off) => off())
    this.bound = []
    this.visible = false
    if (this.pointerInside && this.props.visit) this.props.visit.until = 0
    this.onContent = undefined
    this.unmount()
    forget(this)
  }

  update() {
    if (!this.mounted) return
    const root = document.documentElement
    const { x, y, placement } = computeTooltipPosition({
      reference: this.rect(),
      floating: { width: this.popper.offsetWidth, height: this.popper.offsetHeight },
      viewport: { width: root.clientWidth, height: root.clientHeight },
      placement: this.props.placement,
      offset: this.props.offset,
      altAxis: this.props.altAxis,
    })
    this.placement = placement
    const transform = `translate(${x - this.origin.x}px, ${y - this.origin.y}px)`
    if (this.popper.style.transform !== transform) this.popper.style.transform = transform
    const box = this.box
    if (box && box.getAttribute("data-placement") !== placement) box.setAttribute("data-placement", placement)
  }

  private mount() {
    this.mounted = true
    this.popper.style.transform = "translate(0px, 0px)"
    mountPoint().appendChild(this.popper)
    const start = this.popper.getBoundingClientRect()
    this.origin = { x: start.left, y: start.top }
    this.describe(true)
    this.listen(this.openBound, window, "keydown", this.onKeyDown, true)
    this.listen(this.openBound, document, "pointerdown", this.onOutside, true)
    const follow = () => {
      this.update()
      this.frame = window.requestAnimationFrame(follow)
    }
    this.frame = window.requestAnimationFrame(follow)
  }

  private describe(on: boolean) {
    const { reference } = this
    const id = this.props.describedBy
    if (!reference || !id || this.props.interactive) return
    const ids = (reference.getAttribute("aria-describedby") ?? "").split(/\s+/).filter((token) => token && token !== id)
    if (on) ids.push(id)
    if (ids.length) reference.setAttribute("aria-describedby", ids.join(" "))
    else reference.removeAttribute("aria-describedby")
  }

  private listen(
    list: Array<() => void>,
    target: EventTarget,
    type: string,
    handler: (event: Event) => void,
    options?: boolean | AddEventListenerOptions,
  ) {
    target.addEventListener(type, handler, options)
    list.push(() => target.removeEventListener(type, handler, options))
  }

  private bindPopper() {
    const root = this.root
    if (!root) return
    root.style.pointerEvents = this.props.interactive ? "" : "none"
    this.popperBound.forEach((off) => off())
    this.popperBound = []
    if (!this.props.interactive) return
    this.listen(this.popperBound, root, "mouseenter", this.onPopperEnter)
    this.listen(this.popperBound, root, "mouseleave", this.onPopperLeave)
    this.listen(this.popperBound, root, "focusout", this.onBlur)
  }

  private bind() {
    this.bound.forEach((off) => off())
    this.bound = []
    this.bindPopper()
    const { reference } = this
    const { trigger, hideOnClick, touch } = this.props
    if (!reference || trigger === "manual") return
    const tokens = trigger.split(/\s+/)
    const on = (target: EventTarget, type: string, handler: (event: Event) => void, options?: AddEventListenerOptions) =>
      this.listen(this.bound, target, type, handler, options)
    if (tokens.includes("mouseenter")) {
      on(reference, "mouseenter", this.onEnter)
      on(reference, "mouseleave", this.onLeave)
    }
    if (tokens.includes("focus")) {
      on(reference, "focus", this.onFocus)
      on(reference, "blur", this.onBlur)
    }
    if (tokens.includes("click") || hideOnClick) on(reference, "click", this.onClick)
    if (touch === "hold") {
      on(reference, "touchstart", this.onHold, { passive: true })
      on(reference, "touchend", this.onRelease)
      on(reference, "touchcancel", this.onRelease)
    }
  }

  private scheduleShow(keyboard: boolean) {
    window.clearTimeout(this.hideTimer)
    if (!this.enabled || this.visible) return
    window.clearTimeout(this.showTimer)
    this.hover = true
    this.warm = this.props.instant || keyboard || isWarm()
    const { visit, delay } = this.props
    const spent = visit && this.pointerInside ? performance.now() - visit.since : 0
    const wait = this.warm ? 0 : delay - spent
    if (wait > 0) this.showTimer = window.setTimeout(() => this.show(), wait)
    else this.show()
  }

  private scheduleHide() {
    window.clearTimeout(this.showTimer)
    window.clearTimeout(this.hideTimer)
    if (!this.visible) return
    const wait = this.props.closeDelay
    if (wait > 0) this.hideTimer = window.setTimeout(() => this.hide(), wait)
    else this.hide()
  }

  private inside(node: EventTarget | null) {
    return node instanceof Node && (!!this.root?.contains(node) || !!this.reference?.contains(node))
  }

  private onEnter = () => {
    this.pointerInside = true
    this.pointerFocus = undefined
    const { visit } = this.props
    if (visit) {
      const now = performance.now()
      if (now > visit.until) visit.since = now
      visit.until = Number.POSITIVE_INFINITY
    }
    if (this.suppressed) return
    if (fromTouch() && this.props.touch !== true) return
    this.scheduleShow(false)
  }

  private onLeave = (event: Event) => {
    this.pointerInside = false
    if (this.props.visit) this.props.visit.until = performance.now() + this.props.skipDelay
    this.suppressed = false
    if (this.keyboardFocus) return
    if (fromTouch() && this.props.touch === true) return
    if (this.props.interactive && this.inside((event as MouseEvent).relatedTarget)) return
    this.scheduleHide()
  }

  private onFocus = (event: Event) => {
    if (this.suppressed) return
    const target = event.currentTarget as Element
    const keyboard = !input.pointer && (input.key || target.matches(":focus-visible"))
    this.keyboardFocus = keyboard
    this.pointerFocus = keyboard ? undefined : target
    if (!keyboard && fromTouch() && this.props.touch !== true) return
    this.scheduleShow(keyboard)
  }

  private onBlur = (event: Event) => {
    this.keyboardFocus = false
    if (this.props.interactive && this.inside((event as FocusEvent).relatedTarget)) return
    if (this.pointerInside) return
    this.suppressed = false
    this.scheduleHide()
  }

  private onClick = () => {
    if (this.props.trigger.split(/\s+/).includes("click")) {
      if (this.visible) this.hide()
      else this.scheduleShow(false)
      return
    }
    if (!this.props.hideOnClick) return
    if (fromTouch() && this.props.touch === true) return
    this.suppressed = true
    this.hide()
  }

  private onHold = () => {
    if (!this.enabled) return
    window.clearTimeout(this.showTimer)
    this.showTimer = window.setTimeout(() => {
      this.hover = true
      this.warm = isWarm()
      this.show()
    }, HOLD_DELAY)
  }

  private onRelease = () => {
    window.clearTimeout(this.showTimer)
    this.hide()
  }

  private onPopperEnter = () => {
    window.clearTimeout(this.hideTimer)
  }

  private onPopperLeave = (event: Event) => {
    if (this.inside((event as MouseEvent).relatedTarget)) return
    this.scheduleHide()
  }

  private onKeyDown = (event: Event) => {
    if ((event as KeyboardEvent).key !== "Escape" || !this.visible) return
    if (!this.reference?.closest('[role="menu"],[role="listbox"]')) event.preventDefault()
    this.suppressed = true
    this.hide()
  }

  private onOutside = (event: Event) => {
    if (!this.visible || this.inside(event.target)) return
    this.hide()
  }
}

const warmth = { open: new Set<TooltipController>(), live: new Set<TooltipController>(), until: 0 }

function isWarm() {
  return warmth.open.size > 0 || performance.now() < warmth.until
}

function anchorOrigin(instance: TooltipController, el: HTMLElement) {
  const side = (el.getAttribute("data-placement") ?? "top").split("-")[0]
  const ref = instance.rect()
  const pop = instance.popper.getBoundingClientRect()
  const w = el.offsetWidth
  const h = el.offsetHeight
  const x = Math.min(Math.max(ref.left + ref.width / 2 - pop.left, 0), w)
  const y = Math.min(Math.max(ref.top + ref.height / 2 - pop.top, 0), h)
  const origin =
    side === "top" ? `${x}px ${h}px` : side === "bottom" ? `${x}px 0px` : side === "left" ? `${w}px ${y}px` : `0px ${y}px`
  el.style.setProperty("--tooltip-origin", origin)
}

function dropNow(instance: TooltipController) {
  instance.cancelExit?.()
  instance.cancelExit = undefined
  warmth.live.delete(instance)
  if (instance.visible) {
    instance.replaced = true
    instance.hide()
  } else if (instance.mounted) {
    instance.unmount()
  }
}

function handleMount(instance: TooltipController) {
  instance.cancelExit?.()
  instance.cancelExit = undefined
  let warm = instance.warm
  if (instance.hover) {
    warm = warm || isWarm()
    warmth.live.forEach((other) => other !== instance && dropNow(other))
    warmth.live.add(instance)
    warmth.open.add(instance)
  }
  const el = instance.box
  if (!el) return
  el.setAttribute("data-motion", "instant")
  el.setAttribute("data-placement", instance.placement)
  if (warm) {
    el.setAttribute("data-state", "visible")
    return
  }
  el.setAttribute("data-state", "hidden")
  anchorOrigin(instance, el)
  void el.offsetWidth
  el.removeAttribute("data-motion")
  requestAnimationFrame(() => {
    if (el.getAttribute("data-state") !== "hidden") return
    anchorOrigin(instance, el)
    el.setAttribute("data-state", "visible")
  })
}

function handleHide(instance: TooltipController) {
  if (instance.hover) {
    warmth.open.delete(instance)
    warmth.until = performance.now() + instance.props.skipDelay
  }
  const el = instance.box
  if (!el || instance.replaced) {
    instance.replaced = false
    warmth.live.delete(instance)
    instance.unmount()
    return
  }
  el.removeAttribute("data-motion")
  el.setAttribute("data-state", "exit")
  const finish = () => {
    cancel()
    warmth.live.delete(instance)
    instance.unmount()
  }
  const onEnd = (event: TransitionEvent) => {
    if (event.target === el && event.propertyName === "opacity") finish()
  }
  const fallback = window.setTimeout(finish, parseFloat(getComputedStyle(el).transitionDuration || "0") * 1000 + 80)
  const cancel = () => {
    window.clearTimeout(fallback)
    el.removeEventListener("transitionend", onEnd)
  }
  instance.cancelExit = cancel
  el.addEventListener("transitionend", onEnd)
}

function forget(instance: TooltipController) {
  warmth.open.delete(instance)
  warmth.live.delete(instance)
}

function TooltipBubble({
  className,
  variant,
  children,
  ...props
}: {
  className?: string
  variant?: "text" | "graph"
  children: React.ReactNode
} & Omit<React.ComponentProps<"div">, "className" | "children">) {
  return (
    <div
      role="tooltip"
      data-slot="tooltip"
      data-variant={variant ?? "text"}
      data-state="hidden"
      tabIndex={-1}
      {...props}
      className={tooltipVariants({ className, variant })}
    >
      {children}
    </div>
  )
}

type TooltipDefaults = {
  delay?: number
  visit?: GroupVisit
  skipDelay: number
  variant?: "text" | "graph"
  offset?: TooltipOffset
  placement?: TooltipPlacement
  touch?: TooltipTouch
  disabled?: boolean
  className?: string
}

const TooltipDefaultsContext = React.createContext<TooltipDefaults>({ skipDelay: SKIP_DELAY })

type CoveredBy = (el: Element) => boolean
const TooltipTriggerContext = React.createContext<CoveredBy | null>(null)

function useCoveredBy(nodeRef: React.RefObject<HTMLElement | null>): CoveredBy {
  const parent = React.useContext(TooltipTriggerContext)
  return React.useCallback(
    (el: Element) => !!nodeRef.current?.contains(el) || !!parent?.(el),
    [nodeRef, parent],
  )
}

export interface TooltipProviderProps {
  children: React.ReactNode
  delay?: number
  skipDelay?: number
}

export function TooltipProvider({ children, delay, skipDelay = SKIP_DELAY }: TooltipProviderProps) {
  const parent = React.useContext(TooltipDefaultsContext)
  const value = React.useMemo(() => ({ ...parent, delay: delay ?? parent.delay, skipDelay }), [parent, delay, skipDelay])
  return <TooltipDefaultsContext.Provider value={value}>{children}</TooltipDefaultsContext.Provider>
}

type TooltipPoint = { x: number; y: number; width?: number; height?: number }
export type TooltipAnchor = TooltipPoint | (() => TooltipPoint)

export interface TooltipProps {
  content: React.ReactNode
  children?: React.ReactElement
  open?: boolean
  anchor?: TooltipAnchor
  glide?: boolean
  variant?: "text" | "graph"
  placement?: TooltipPlacement
  delay?: number
  closeDelay?: number
  instant?: boolean
  offset?: TooltipOffset
  interactive?: boolean
  trigger?: string
  hideOnClick?: boolean
  disabled?: boolean
  auto?: boolean
  touch?: TooltipTouch
  static?: boolean
  className?: string
}

export function Tooltip({ content, children, open, anchor, glide, placement: placementProp, static: isStatic, ...props }: TooltipProps) {
  const defaults = React.useContext(TooltipDefaultsContext)
  const placement = placementProp ?? defaults.placement ?? "top"
  const coveredBy = React.useContext(TooltipTriggerContext)
  const variant = props.variant ?? defaults.variant
  const offset = props.offset ?? defaults.offset ?? OFFSET
  const className = props.className ?? (props.variant === undefined ? defaults.className : undefined)

  if (anchor) {
    return (
      <AnchoredTooltip
        content={content}
        anchor={anchor}
        open={open ?? true}
        glide={glide}
        variant={variant}
        placement={placement}
        offset={offset}
        className={className}
      />
    )
  }
  if (!children) return null

  if (isStatic) {
    return (
      <StaticTooltip
        content={content}
        open={open ?? true}
        variant={variant}
        placement={placement}
        offset={offset}
        disabled={props.disabled ?? defaults.disabled}
        className={className}
      >
        {children}
      </StaticTooltip>
    )
  }

  return (
    <TriggeredTooltip
      {...props}
      content={content}
      open={open}
      variant={variant}
      placement={placement}
      offset={offset}
      delay={props.delay ?? defaults.delay ?? COLD_DELAY}
      visit={props.delay === undefined ? defaults.visit : undefined}
      skipDelay={defaults.skipDelay}
      touch={props.touch ?? defaults.touch}
      disabled={props.disabled ?? defaults.disabled}
      coveredBy={coveredBy}
      className={className}
    >
      {children}
    </TriggeredTooltip>
  )
}

function TriggeredTooltip({
  content,
  children,
  open,
  variant,
  placement = "top",
  delay,
  visit,
  skipDelay,
  closeDelay,
  instant,
  offset = OFFSET,
  interactive,
  trigger,
  hideOnClick,
  disabled,
  auto,
  touch,
  coveredBy,
  className,
}: Omit<TooltipProps, "anchor" | "delay"> & {
  children: React.ReactElement
  delay: number
  visit?: GroupVisit
  skipDelay: number
  coveredBy: CoveredBy | null
}) {
  const nodeRef = React.useRef<HTMLElement | null>(null)
  const covers = useCoveredBy(nodeRef)
  const [container, setContainer] = React.useState<HTMLDivElement | null>(null)
  const controllerRef = React.useRef<TooltipController | null>(null)
  const bubbleId = React.useId()

  const controlled = open !== undefined
  const close = closeDelay ?? (interactive ? INTERACTIVE_CLOSE_DELAY : 0)
  const [skid, distance] = offset
  const settings: ControllerProps = {
    placement,
    offset: [skid, distance],
    altAxis: variant === "graph",
    interactive: !!interactive,
    trigger: controlled ? "manual" : (trigger ?? "mouseenter focus"),
    hideOnClick: controlled ? false : (hideOnClick ?? true),
    touch: touch ?? false,
    delay,
    closeDelay: close,
    skipDelay,
    instant: !!instant,
    visit,
    describedBy: bubbleId,
    covered: () => !!auto && !!nodeRef.current && !!coveredBy?.(nodeRef.current),
  }

  const latest = React.useRef({ settings, auto, coveredBy, disabled, open, instant, childRef: undefined as React.Ref<unknown> | undefined })
  // eslint-disable-next-line react-hooks/refs, @typescript-eslint/no-explicit-any
  latest.current = { settings, auto, coveredBy, disabled, open, instant, childRef: (children as React.ReactElement<any>).props?.ref }

  const triggerRefCallback = React.useCallback((node: HTMLElement | null) => {
    nodeRef.current = node
    const now = latest.current
    const origRef = now.childRef
    if (typeof origRef === "function") {
      ;(origRef as (node: HTMLElement | null) => void)(node)
    } else if (origRef != null && typeof origRef === "object") {
      ;(origRef as React.MutableRefObject<HTMLElement | null>).current = node
    }
    controllerRef.current?.destroy()
    controllerRef.current = null
    setContainer(null)
    if (!node) return
    if (now.auto && now.coveredBy?.(node)) return
    watchInput()
    const controller = new TooltipController(node, () => node.getBoundingClientRect(), now.settings, setContainer)
    controller.setEnabled(!now.disabled)
    controllerRef.current = controller
    if (now.open) {
      controller.warm = !!now.instant
      controller.show()
    }
  }, [])

  React.useEffect(() => {
    const controller = controllerRef.current
    if (!controller) return
    controller.setProps(latest.current.settings)
    controller.setEnabled(!disabled)
  }, [placement, skid, distance, variant, interactive, trigger, hideOnClick, touch, delay, visit, close, skipDelay, instant, disabled, controlled])

  React.useEffect(() => {
    const controller = controllerRef.current
    if (!controller || open === undefined) return
    controller.hover = false
    controller.warm = !!instant
    if (open) controller.show()
    else controller.hide()
  }, [open, instant])

  React.useLayoutEffect(() => {
    if (container) controllerRef.current?.contentReady()
  }, [container])

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const triggerNode = React.cloneElement(children as React.ReactElement<any>, { ref: triggerRefCallback })

  return (
    <>
      {auto ? (
        triggerNode
      ) : (
        <TooltipTriggerContext.Provider value={covers}>{triggerNode}</TooltipTriggerContext.Provider>
      )}
      {container &&
        createPortal(
          <TooltipBubble id={bubbleId} className={className} variant={variant}>
            {content}
          </TooltipBubble>,
          container,
        )}
    </>
  )
}

export const tooltipStaticVariants = tv({
  slots: {
    root: "inline-flex",
    rail: "flex",
    bubble: "w-max shrink-0",
  },
  variants: {
    side: {
      top: { root: "flex-col-reverse items-center", rail: "self-stretch [contain:inline-size]" },
      bottom: { root: "flex-col items-center", rail: "self-stretch [contain:inline-size]" },
      left: { root: "flex-row-reverse" },
      right: { root: "flex-row" },
    },
    align: {
      center: {},
      start: {},
      end: {},
    },
  },
  compoundVariants: [
    { side: ["top", "bottom"], align: "center", class: { rail: "justify-center" } },
    { side: ["top", "bottom"], align: "start", class: { rail: "justify-start" } },
    { side: ["top", "bottom"], align: "end", class: { rail: "justify-end" } },
    { side: ["left", "right"], align: "center", class: { root: "items-center" } },
    { side: ["left", "right"], align: "start", class: { root: "items-start" } },
    { side: ["left", "right"], align: "end", class: { root: "items-end" } },
  ],
  defaultVariants: { side: "top", align: "center" },
})

type StaticSide = "top" | "bottom" | "left" | "right"

const STATIC_ORIGIN: Record<StaticSide, string> = {
  top: "50% 100%",
  bottom: "50% 0%",
  left: "100% 50%",
  right: "0% 50%",
}

function StaticTooltip({
  content,
  children,
  open,
  variant,
  placement = "top",
  offset = OFFSET,
  disabled,
  className,
}: {
  content: React.ReactNode
  children: React.ReactElement
  open: boolean
  variant?: "text" | "graph"
  placement?: TooltipPlacement
  offset?: TooltipOffset
  disabled?: boolean
  className?: string
}) {
  const rootRef = React.useRef<HTMLSpanElement | null>(null)
  const covers = useCoveredBy(rootRef)
  const id = React.useId()
  const [sideName, alignName] = (placement === "auto" ? "top" : placement).split("-")
  const side = (sideName in STATIC_ORIGIN ? sideName : "top") as StaticSide
  const align = alignName === "start" || alignName === "end" ? alignName : "center"
  const [skid, distance] = Array.isArray(offset) ? offset : OFFSET
  const vertical = side === "top" || side === "bottom"
  const slots = tooltipStaticVariants({ side, align })

  if (disabled) return children

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const trigger = children as React.ReactElement<any>
  const describedBy = [trigger.props["aria-describedby"], open ? id : undefined].filter(Boolean).join(" ") || undefined

  return (
    <TooltipTriggerContext.Provider value={covers}>
      <span ref={rootRef} data-slot="tooltip-static" className={slots.root()} style={{ gap: distance }}>
        {React.cloneElement(trigger, { "aria-describedby": describedBy })}
        <span className={slots.rail()}>
          <TooltipBubble
            id={id}
            variant={variant}
            data-state={open ? "visible" : "hidden"}
            data-placement={placement}
            aria-hidden={open ? undefined : true}
            className={slots.bubble({ className })}
            style={
              {
                "--tooltip-origin": STATIC_ORIGIN[side],
                translate: vertical ? `${skid}px 0` : `0 ${skid}px`,
              } as React.CSSProperties
            }
          >
            {content}
          </TooltipBubble>
        </span>
      </span>
    </TooltipTriggerContext.Provider>
  )
}

function rectOf(anchor: TooltipAnchor): DOMRect {
  const a = typeof anchor === "function" ? anchor() : anchor
  const width = a.width ?? 0
  const height = a.height ?? 0
  return {
    x: a.x,
    y: a.y,
    left: a.x,
    top: a.y,
    right: a.x + width,
    bottom: a.y + height,
    width,
    height,
    toJSON() {
      return this
    },
  } as DOMRect
}

function AnchoredTooltip({
  content,
  anchor,
  open,
  glide = false,
  variant,
  placement = "top",
  offset = OFFSET,
  className,
}: {
  content: React.ReactNode
  anchor: TooltipAnchor
  open: boolean
  glide?: boolean
  variant?: "text" | "graph"
  placement?: TooltipPlacement
  offset?: TooltipOffset
  className?: string
}) {
  const [container, setContainer] = React.useState<HTMLDivElement | null>(null)
  const controllerRef = React.useRef<TooltipController | null>(null)
  const anchorRef = React.useRef(anchor)
  const [skid, distance] = offset

  React.useEffect(() => {
    const controller = new TooltipController(
      null,
      () => rectOf(anchorRef.current),
      { ...MANUAL, placement, offset: [skid, distance], altAxis: variant === "graph" },
      setContainer,
    )
    controllerRef.current = controller
    if (open) controller.show()
    return () => {
      controller.destroy()
      controllerRef.current = null
      setContainer(null)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  React.useLayoutEffect(() => {
    if (container) controllerRef.current?.contentReady()
  }, [container])

  React.useLayoutEffect(() => {
    const controller = controllerRef.current
    if (!controller || !container) return
    const moving = glide && !prefersReducedMotion() && controller.visible
    const popper = controller.popper
    popper.style.transition = moving ? `transform ${duration.fast}ms ${easing.out}` : ""
    if (!moving) return
    const settle = window.setTimeout(() => {
      popper.style.transition = ""
    }, duration.fast + 40)
    return () => window.clearTimeout(settle)
  }, [glide, anchor, placement, container])

  React.useEffect(() => {
    anchorRef.current = anchor
    controllerRef.current?.setProps({ placement, offset: [skid, distance], altAxis: variant === "graph" })
  }, [anchor, placement, skid, distance, variant])

  React.useEffect(() => {
    const controller = controllerRef.current
    if (!controller) return
    if (open) controller.show()
    else controller.hide()
  }, [open])

  return (
    <>
      <span aria-hidden data-slot="tooltip-anchor" className="pointer-events-none fixed top-0 left-0 size-0" />
      {container &&
        createPortal(
          <TooltipBubble className={className} variant={variant}>
            {content}
          </TooltipBubble>,
          container,
        )}
    </>
  )
}

export interface TooltipGroupProps {
  children: React.ReactNode
  variant?: "text" | "graph"
  delay?: number
  skipDelay?: number
  offset?: TooltipOffset
  placement?: TooltipPlacement
  disabled?: boolean
  touch?: TooltipTouch
  className?: string
}

export function TooltipGroup({ children, variant, delay, skipDelay, offset, placement, disabled, touch, className }: TooltipGroupProps) {
  const parent = React.useContext(TooltipDefaultsContext)
  const [visit] = React.useState<GroupVisit>(() => ({ since: 0, until: 0 }))
  const value = React.useMemo<TooltipDefaults>(
    () => ({
      delay: delay ?? parent.delay ?? (variant === "graph" ? undefined : GROUP_DELAY),
      visit: parent.visit ?? visit,
      skipDelay: skipDelay ?? parent.skipDelay,
      variant: variant ?? parent.variant,
      offset: offset ?? parent.offset,
      placement: placement ?? parent.placement,
      touch: touch ?? parent.touch,
      disabled: disabled ?? parent.disabled,
      className: className ?? parent.className,
    }),
    [parent, visit, delay, skipDelay, variant, offset, placement, touch, disabled, className],
  )
  return <TooltipDefaultsContext.Provider value={value}>{children}</TooltipDefaultsContext.Provider>
}

export const tooltipGraphVariants = tv({
  slots: {
    header: "flex w-full items-start justify-between gap-4",
    headerText: "flex min-w-0 flex-col gap-0.5",
    title: "text-sm font-medium leading-tight text-balance text-popover-foreground",
    description: "text-xs text-pretty text-muted-foreground",
    link: "text-xs text-popover-foreground underline-offset-[3px]",
    value:
      "inline-flex shrink-0 items-center rounded-md bg-muted px-1.5 py-0.5 text-xs font-medium tabular-nums text-popover-foreground",
    separator: "h-px w-full bg-border",
    section:
      "relative flex w-full flex-col gap-1.5 pl-3 before:absolute before:inset-y-0.5 before:left-0 before:w-0.5 before:rounded-full before:content-['']",
    stat: "flex items-center gap-2.5",
    statLabel: "min-w-0 flex-1 truncate text-xs text-popover-foreground",
    statPercent: "shrink-0 text-xs tabular-nums text-muted-foreground",
  },
  variants: {
    tone: {
      brand: { section: "before:bg-brand" },
      info: { section: "before:bg-info" },
      success: { section: "before:bg-success" },
      warning: { section: "before:bg-warning" },
      destructive: { section: "before:bg-destructive" },
      neutral: { section: "before:bg-foreground" },
    },
    indent: { true: { stat: "pl-3" } },
  },
  defaultVariants: { tone: "neutral" },
})

export function TooltipHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="tooltip-header" className={tooltipGraphVariants().header({ className })} {...props} />
}

export function TooltipHeaderText({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="tooltip-header-text" className={tooltipGraphVariants().headerText({ className })} {...props} />
  )
}

export function TooltipTitle({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="tooltip-title" className={tooltipGraphVariants().title({ className })} {...props} />
}

export function TooltipDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="tooltip-description" className={tooltipGraphVariants().description({ className })} {...props} />
  )
}

export type TooltipLinkProps = Omit<LinkProps, "variant" | "underline">

export function TooltipLink({ className, ...props }: TooltipLinkProps) {
  return (
    <Link data-slot="tooltip-link" variant="prose" className={tooltipGraphVariants().link({ className })} {...props} />
  )
}

export function TooltipValue({ className, ...props }: React.ComponentProps<"span">) {
  return <span data-slot="tooltip-value" className={tooltipGraphVariants().value({ className })} {...props} />
}

export function TooltipSeparator({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="separator"
      data-slot="tooltip-separator"
      className={tooltipGraphVariants().separator({ className })}
      {...props}
    />
  )
}

export type TooltipTone = "brand" | "info" | "success" | "warning" | "destructive" | "neutral"

export interface TooltipSectionProps extends React.ComponentProps<"div"> {
  tone?: TooltipTone
}

export function TooltipSection({ className, tone, ...props }: TooltipSectionProps) {
  return (
    <div data-slot="tooltip-section" className={tooltipGraphVariants({ tone }).section({ className })} {...props} />
  )
}

export interface TooltipStatProps extends Omit<React.ComponentProps<"div">, "children"> {
  label: React.ReactNode
  value: React.ReactNode
  percent?: React.ReactNode
  indent?: boolean
}

export function TooltipStat({ className, label, value, percent, indent, ...props }: TooltipStatProps) {
  const slots = tooltipGraphVariants({ indent })
  return (
    <div data-slot="tooltip-stat" className={slots.stat({ className })} {...props}>
      <span className={slots.statLabel()}>{label}</span>
      {percent != null && <span className={slots.statPercent()}>{percent}</span>}
      <TooltipValue>{value}</TooltipValue>
    </div>
  )
}

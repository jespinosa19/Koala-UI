"use client"

import * as React from "react"
import { Select as SelectPrimitive } from "radix-ui"
import { CaretDown, Check } from "@/lib/icons"

import { tv, type VariantProps } from "@/lib/tv"
import { hitCoarse, hitY } from "@/lib/hit-area"
import { cn } from "@/lib/utils"
import { EarlyPress } from "@/lib/early-press"
import { useControlSize } from "@/lib/surface"
import { useFieldContext } from "@/lib/field-context"
import { Tooltip, type TooltipProps } from "@/components/ui/tooltip"

const OPENS_BELOW = [
  "origin-(--radix-select-content-transform-origin)",
  "transition-[opacity,scale,translate] duration-fast data-[state=closed]:duration-[calc(var(--duration-fast)*0.7)] ease-out",
  "starting:opacity-0 starting:scale-97 data-[state=closed]:scale-97",
  "data-[side=bottom]:starting:-translate-y-1 data-[side=top]:starting:translate-y-1",
  "data-[side=bottom]:data-[state=closed]:-translate-y-1 data-[side=top]:data-[state=closed]:translate-y-1",
]

const UNFOLDS = [
  "transition-[opacity,clip-path] duration-quick data-[state=closed]:duration-[calc(var(--duration-quick)*0.7)] ease-out",
  "not-data-ready:transition-none not-data-ready:opacity-0",
  "not-data-ready:[clip-path:var(--select-shut)]! data-[state=closed]:[clip-path:var(--select-shut)]",
  "motion-reduce:[clip-path:none]!",
]

const INVALID_OPEN = "aria-[invalid=true]:data-[state=open]:destructive-ring"

export const selectVariants = tv({
  slots: {
    trigger: [
      "group flex w-full cursor-pointer items-center justify-between gap-1.5 border border-key-edge border-t-key-edge-top",
      "bg-key-field [--placeholder:var(--key-placeholder)] px-3.5 text-sm pointer-coarse:text-base font-normal text-left text-foreground shadow-key",
      "transition-[border-color,background-color,box-shadow,scale] duration-fast ease-out",
      "hover:bg-key-field-hover disabled:shadow-none",
      "outline-none focus-visible:border-field-focus focus-visible:focus-ring",
      "disabled:cursor-not-allowed disabled:opacity-50",
      "aria-[invalid=true]:border-destructive aria-[invalid=true]:focus-visible:destructive-ring",
      "data-[placeholder]:font-normal data-[placeholder]:text-placeholder",
      "[&>span]:flex [&>span]:min-w-0 [&>span]:items-center [&>span]:gap-2 [&>span]:truncate",
      "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 pointer-coarse:[&_svg:not([class*='size-'])]:size-5 [&_[data-slot=agent-mascot]]:size-4 pointer-coarse:[&_[data-slot=agent-mascot]]:size-5 [&_[data-slot=agent-mascot][data-contained]]:p-px",
      "[&>span_svg:where(:not([class*='text-']))]:text-muted-foreground",
      "[&>svg]:text-muted-foreground",
    ],
    chevron: [
      "size-4 shrink-0 text-muted-foreground",
      "caret-turn-fast",
      "group-data-[state=open]:rotate-180",
    ],
    content: [
      "group/select-content relative z-50 min-w-[var(--radix-select-trigger-width)] overflow-hidden",
      "pointer-coarse:has-[[data-slot=select-item-hint]]:min-w-[max(var(--radix-select-trigger-width),--spacing(56))]",
      "rounded-lg bg-popover text-popover-foreground shadow-lg ring-1 ring-inset ring-popover-edge [--surface:var(--popover)]",
      "motion-reduce-fade data-[state=closed]:pointer-events-none! data-[state=closed]:animate-presence-hold data-[state=closed]:[animation-duration:var(--duration-quick)] data-[state=closed]:opacity-0",
    ],
    viewport: "scroll-fade scroll-py-10 p-1",
    item: [
      "relative flex min-h-control-sm w-full cursor-pointer select-none items-center gap-2 rounded-[calc(var(--radius)*0.6667)] py-1 pl-2 pr-7 has-data-[slot=select-item-detail]:pr-8",
      "text-sm font-normal outline-none",
      "transition-colors duration-fast ease-out",
      "focus:bg-menu-highlight focus:text-accent-foreground",
      "data-[active=true]:bg-menu-highlight data-[active=true]:text-accent-foreground",
      "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      "[&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_[data-slot=agent-mascot]]:size-5 [&_[data-slot=agent-mascot][data-contained]]:p-px",
      "[&>[data-slot$=item-text]]:flex [&>[data-slot$=item-text]]:min-w-0 [&>[data-slot$=item-text]]:items-center [&>[data-slot$=item-text]]:gap-2",
      "[&>[data-slot=select-item-text]_svg:where(:not([class*='text-']))]:text-muted-foreground [&>[data-slot=combobox-item-text]_svg:where(:not([class*='text-']))]:text-muted-foreground",
    ],
    itemText: "flex min-w-0 items-center gap-2",
    itemDetail: "ml-auto shrink-0 pl-3 text-ui font-normal text-muted-foreground tabular-nums",
    itemIndicator: "absolute right-2 flex size-4 items-center justify-center text-foreground",
    label: "px-2 py-1 text-xs font-medium text-muted-foreground",
    separator: "-mx-0.75 my-1 h-px bg-border",
    scrollButton: "absolute inset-x-0 z-10 flex h-7 cursor-pointer items-center justify-center text-muted-foreground",

    searchValue: "-my-0.5 flex min-w-0 flex-1 items-center gap-2 truncate py-0.5 text-left",
    search: "shrink-0 p-1",
    list: [
      "group/select-search-list p-1",
      "max-h-[min(18rem,var(--radix-popover-content-available-height,18rem))]",
      "overflow-y-auto overscroll-contain scroll-fade scroll-py-10",
    ],
    empty: "px-3 py-6 text-center text-sm text-muted-foreground group-has-[[data-slot=select-search-item]]/select-search-list:hidden",
  },
  variants: {
    size: {
      sm: { trigger: `h-control-sm rounded-md px-2.5 ${hitY}` },
      md: { trigger: `h-control-md rounded-[calc(var(--radius)*0.8333)] px-3 ${hitCoarse}` },
      lg: { trigger: `h-control-lg rounded-[calc(var(--radius)*0.9167)] px-3.5 text-sm pointer-coarse:text-base ${hitCoarse}` },
    },
    variant: {
      outline: {},
      ghost: {
        trigger: [
          "h-7 w-auto justify-start gap-1.5 rounded-[calc(var(--radius)*0.6667)] border-transparent bg-transparent px-2 text-sm pointer-coarse:text-sm font-medium text-muted-foreground shadow-none",
          "hover:border-transparent hover:bg-muted-hover hover:text-foreground data-[state=open]:bg-muted data-[state=open]:text-foreground",
          "[&_svg:not([class*='size-'])]:size-3.5 pointer-coarse:[&_svg:not([class*='size-'])]:size-3.5",
        ],
        chevron: "size-3.5",
      },
    },
    panel: {
      floating: {
        trigger: ["data-[state=open]:border-field-focus data-[state=open]:focus-ring", INVALID_OPEN],
        content: OPENS_BELOW,
      },
      inline: { trigger: INVALID_OPEN, content: OPENS_BELOW },
      over: {
        trigger: INVALID_OPEN,
        content: [
          UNFOLDS,
          "[--select-shut:inset(var(--select-above,0px)_--spacing(1)_var(--select-below,0px)_round_calc(var(--radius)*0.6667))]",
          "[clip-path:inset(--spacing(-12)_round_var(--radius))]",
        ],
      },
      joined: {
        trigger: [
          "transition-[border-color,background-color,box-shadow] duration-quick data-[state=closed]:duration-[calc(var(--duration-quick)*0.7)]",
          "data-[state=open]:bg-popover",
          "data-panel-side:[border-image:linear-gradient(transparent,transparent)_1] data-panel-side:not-aria-[invalid=true]:border-input!",
          "data-[panel-side=bottom]:rounded-b-none data-[panel-side=top]:rounded-t-none",
        ],
        content: [
          "w-(--radix-select-trigger-width) overflow-visible bg-transparent [--surface:var(--popover)] shadow-none ring-0 motion-safe:opacity-100!",
          "not-data-ready:[--select-hidden:100%] data-[state=closed]:[--select-hidden:100%] motion-reduce:[--select-hidden:0%]!",
          "before:pointer-events-none before:absolute before:inset-x-0 before:-z-1 before:rounded-[var(--select-corner,var(--radius-md))] before:border before:border-popover-edge before:shadow-lg",
          "after:pointer-events-none after:absolute after:inset-x-0 after:-z-2 after:bg-popover",
          "after:transition-[top,bottom,background-color] after:duration-quick data-[state=closed]:after:duration-[calc(var(--duration-quick)*0.7)] after:ease-out",
          "not-data-ready:after:transition-none not-data-ready:after:bg-(--select-fill,transparent) data-[state=closed]:after:bg-(--select-fill,transparent)",
          "before:transition-[top,bottom,border-color,box-shadow] before:duration-quick data-[state=closed]:before:duration-[calc(var(--duration-quick)*0.7)] before:ease-out",
          "not-data-ready:before:transition-none not-data-ready:before:border-(--select-edge,transparent) not-data-ready:before:shadow-none",
          "data-[state=closed]:before:border-(--select-edge,transparent) data-[state=closed]:before:shadow-none",
          "data-[side=bottom]:before:-top-(--radix-select-trigger-height) data-[side=bottom]:before:bottom-(--select-hidden,0%) data-[side=bottom]:after:top-0 data-[side=bottom]:after:bottom-(--select-hidden,0%) data-[side=bottom]:after:rounded-b-[var(--select-corner,var(--radius-md))]",
          "data-[side=top]:before:-bottom-(--radix-select-trigger-height) data-[side=top]:before:top-(--select-hidden,0%) data-[side=top]:after:bottom-0 data-[side=top]:after:top-(--select-hidden,0%) data-[side=top]:after:rounded-t-[var(--select-corner,var(--radius-md))]",
        ],
        viewport: [
          "transition-[clip-path] duration-quick group-data-[state=closed]/select-content:duration-[calc(var(--duration-quick)*0.7)] ease-out",
          "group-not-data-ready/select-content:transition-none",
          "group-data-[side=bottom]/select-content:[clip-path:inset(0_1px_calc(var(--select-hidden,0%)+1px)_round_var(--select-corner,var(--radius-md)))]",
          "group-data-[side=top]/select-content:[clip-path:inset(calc(var(--select-hidden,0%)+1px)_1px_0_round_var(--select-corner,var(--radius-md)))]",
        ],
        scrollButton: "group-data-[state=closed]/select-content:hidden",
        item: [
          "rounded-sm pl-(--select-start,--spacing(2)) pr-2 not-first:mt-0.5 has-data-[slot=select-item-detail]:pr-2",
          "data-[state=checked]:bg-foreground/6 data-[state=checked]:font-medium data-[state=checked]:focus:bg-strong-11",
        ],
        itemIndicator: "hidden",
      },
    },
  },
  defaultVariants: { size: "md", panel: "floating", variant: "outline" },
})

export type SelectPanel = "floating" | "over" | "joined"

const SelectPanelContext = React.createContext<{ panel: SelectPanel; picked: boolean }>({ panel: "floating", picked: false })

export interface SelectProps extends React.ComponentProps<typeof SelectPrimitive.Root> {
  panel?: SelectPanel
}

export function Select({ panel = "floating", value, defaultValue, onValueChange, ...props }: SelectProps) {
  const [inner, setInner] = React.useState(defaultValue)
  const picked = Boolean(value ?? inner)
  const context = React.useMemo(() => ({ panel, picked }), [panel, picked])
  return (
    <SelectPanelContext.Provider value={context}>
      <SelectPrimitive.Root
        value={value}
        defaultValue={defaultValue}
        onValueChange={(next) => {
          setInner(next)
          onValueChange?.(next)
        }}
        {...props}
      />
    </SelectPanelContext.Provider>
  )
}

export const SelectGroup = SelectPrimitive.Group
export const SelectValue = SelectPrimitive.Value

type SelectVariantProps = VariantProps<typeof selectVariants>

export interface SelectTriggerProps
  extends React.ComponentProps<typeof SelectPrimitive.Trigger>,
    Pick<SelectVariantProps, "size" | "variant"> {}

export function SelectTrigger({
  className,
  children,
  size,
  variant,
  id,
  disabled,
  "aria-describedby": ariaDescribedBy,
  ...props
}: SelectTriggerProps) {
  const { panel } = React.useContext(SelectPanelContext)
  const slots = selectVariants({ size: useControlSize(size), variant, panel: variant === "ghost" ? "inline" : panel })
  const field = useFieldContext()
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-variant={variant ?? "outline"}
      id={id ?? field?.id}
      disabled={disabled ?? field?.disabled}
      aria-describedby={ariaDescribedBy ?? field?.describedBy}
      aria-invalid={field?.hasError || undefined}
      className={slots.trigger({ className })}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <CaretDown weight="bold" className={slots.chevron()} />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

export type SelectContentProps = React.ComponentProps<typeof SelectPrimitive.Content>

const REOPEN_KEYS = ["Enter", " ", "ArrowDown", "ArrowUp"]

function findTrigger(content: HTMLElement) {
  return document.querySelector<HTMLElement>(`[aria-controls="${CSS.escape(content.id)}"]`)
}

function ignoreReleaseOf(press: PointerEvent) {
  const onRelease = (release: PointerEvent) => {
    if (Math.hypot(release.pageX - press.pageX, release.pageY - press.pageY) <= 10) release.preventDefault()
  }
  document.addEventListener("pointerup", onRelease, { capture: true, once: true })
}

function SelectMotion({ triggerRef, unfolds }: { triggerRef: React.RefObject<HTMLElement | null>; unfolds: boolean }) {
  const ref = React.useRef<HTMLSpanElement>(null)
  React.useLayoutEffect(() => {
    const content = ref.current?.closest<HTMLElement>("[data-slot=select-content]")
    if (!content) return
    triggerRef.current = findTrigger(content)
    let released: HTMLElement | null = null

    const syncPage = () => {
      const wrapper = content.parentElement
      if (wrapper) wrapper.style.pointerEvents = content.dataset.state === "open" ? "" : "none"
      if (content.dataset.state === "open") {
        if (released) released.style.pointerEvents = "none"
        released = null
        return
      }
      if (released) return
      let node = triggerRef.current?.parentElement ?? null
      while (node && node.style.pointerEvents !== "none") node = node.parentElement
      if (!node) return
      node.style.pointerEvents = node === document.body ? "" : "auto"
      released = node
    }
    const placeSide = () => {
      if (triggerRef.current && content.dataset.side) triggerRef.current.dataset.panelSide = content.dataset.side
    }
    const observer = new MutationObserver(() => {
      syncPage()
      if (unfolds) placeSide()
    })
    observer.observe(content, { attributes: true, attributeFilter: ["data-state", "data-side"] })

    const frame = requestAnimationFrame(() => {
      if (!unfolds) return
      const box = content.getBoundingClientRect()
      const row = content.querySelector("[data-slot=select-item][data-state=checked]")?.getBoundingClientRect()
      if (row) {
        content.style.setProperty("--select-above", `${Math.max(0, row.top - box.top)}px`)
        content.style.setProperty("--select-below", `${Math.max(0, box.bottom - row.bottom)}px`)
      }
      if (triggerRef.current) {
        const { borderTopLeftRadius: top, borderBottomLeftRadius: bottom, borderTopColor: edge, backgroundColor: fill, paddingLeft, borderLeftWidth } = getComputedStyle(triggerRef.current)
        content.style.setProperty("--select-corner", parseFloat(top) > parseFloat(bottom) ? top : bottom)
        content.style.setProperty("--select-edge", edge)
        content.style.setProperty("--select-fill", fill)
        content.style.setProperty("--select-start", `calc(${parseFloat(paddingLeft) + parseFloat(borderLeftWidth)}px - var(--spacing))`)
      }
      placeSide()
      void getComputedStyle(content).clipPath
      void getComputedStyle(content, "::before").bottom
      void getComputedStyle(content, "::after").bottom
      content.dataset.ready = ""
      const invalid = triggerRef.current?.getAttribute("aria-invalid") === "true"
      content.style.setProperty("--select-edge", invalid ? "var(--destructive)" : "var(--input)")
    })
    const field = triggerRef.current
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      if (field) delete field.dataset.panelSide
    }
  }, [triggerRef, unfolds])
  return <span ref={ref} hidden />
}

export function SelectContent({
  className,
  children,
  position: positionProp,
  sideOffset: sideOffsetProp,
  onPointerDown,
  onPointerUp,
  onKeyDown,
  onKeyDownCapture,
  onPointerDownOutside,
  onCloseAutoFocus,
  onFocus,
  ref,
  ...props
}: SelectContentProps) {
  const { panel: asked, picked } = React.useContext(SelectPanelContext)
  const panel = asked === "over" && !picked ? "floating" : asked
  const slots = selectVariants({ panel })
  const position = positionProp ?? (panel === "over" ? "item-aligned" : "popper")
  const sideOffset = sideOffsetProp ?? (panel === "joined" ? 0 : 6)
  const input = React.useRef<"keyboard" | "pointer">("pointer")
  const trigger = React.useRef<HTMLElement | null>(null)
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const setContentRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      contentRef.current = node
      if (typeof ref === "function") ref(node)
      else if (ref) ref.current = node
    },
    [ref],
  )
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        ref={setContentRef}
        data-slot="select-content"
        data-panel={panel}
        position={position}
        sideOffset={sideOffset}
        onFocus={(event) => {
          onFocus?.(event)
          const id = event.currentTarget.id
          if (!trigger.current?.isConnected && id) {
            trigger.current = findTrigger(event.currentTarget)
          }
        }}
        onPointerDown={(event) => {
          input.current = "pointer"
          onPointerDown?.(event)
        }}
        onPointerUp={(event) => {
          input.current = "pointer"
          onPointerUp?.(event)
        }}
        onKeyDown={(event) => {
          input.current = "keyboard"
          onKeyDown?.(event)
        }}
        onKeyDownCapture={(event) => {
          onKeyDownCapture?.(event)
          if (event.currentTarget.dataset.state !== "closed") return
          event.preventDefault()
          event.stopPropagation()
          if (!REOPEN_KEYS.includes(event.key)) return
          trigger.current?.dispatchEvent(new KeyboardEvent("keydown", { key: event.key, bubbles: true, cancelable: true }))
        }}
        onPointerDownOutside={(event) => {
          input.current = "pointer"
          onPointerDownOutside?.(event)
          const press = event.detail.originalEvent
          if (!trigger.current?.contains(press.target as Node)) return
          event.preventDefault()
          if (press.pointerType === "mouse") ignoreReleaseOf(press)
        }}
        onCloseAutoFocus={(event) => {
          onCloseAutoFocus?.(event)
          const target = trigger.current
          trigger.current = null
          if (event.defaultPrevented || !target?.isConnected) return
          const focused = document.activeElement
          const movedOn = focused && focused !== document.body && !(event.currentTarget as Node | null)?.contains(focused)
          if (!movedOn && input.current === "keyboard") return
          event.preventDefault()
          if (movedOn) return
          target.focus({ preventScroll: true, focusVisible: false } as FocusOptions)
        }}
        className={slots.content({
          className: cn(
            position === "popper" && "max-h-[min(20rem,var(--radix-select-content-available-height,20rem))]",
            className,
          ),
        })}
        {...props}
      >
        <EarlyPress contentRef={contentRef} />
        <SelectMotion triggerRef={trigger} unfolds={panel !== "floating"} />
        <SelectPrimitive.ScrollUpButton className={slots.scrollButton({ className: "top-0" })}>
          <CaretDown weight="bold" className="size-4 rotate-180" />
        </SelectPrimitive.ScrollUpButton>
        <SelectPrimitive.Viewport
          className={slots.viewport({
            className: position === "popper" && "w-full min-w-[var(--radix-select-trigger-width)]",
          })}
        >
          {children}
        </SelectPrimitive.Viewport>
        <SelectPrimitive.ScrollDownButton className={slots.scrollButton({ className: "bottom-0" })}>
          <CaretDown weight="bold" className="size-4" />
        </SelectPrimitive.ScrollDownButton>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
}

export interface SelectItemProps extends React.ComponentProps<typeof SelectPrimitive.Item> {
  detail?: React.ReactNode
  tooltip?: React.ReactNode
  tooltipPlacement?: TooltipProps["placement"]
}

export function SelectItem({
  className,
  children,
  detail,
  tooltip,
  tooltipPlacement = "right",
  ...props
}: SelectItemProps) {
  const slots = selectVariants({ panel: React.useContext(SelectPanelContext).panel })
  const detailId = React.useId()
  const item = (
    <SelectPrimitive.Item
      data-slot="select-item"
      aria-describedby={detail ? detailId : undefined}
      className={slots.item({ className: cn(tooltip && "pointer-coarse:flex-wrap pointer-coarse:gap-y-0.5", className) })}
      {...props}
    >
      <span className={slots.itemIndicator()}>
        <SelectPrimitive.ItemIndicator>
          <Check weight="bold" className="size-4" />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText data-slot="select-item-text" className={slots.itemText()}>
        {children}
      </SelectPrimitive.ItemText>
      {detail ? (
        <span id={detailId} data-slot="select-item-detail" className={slots.itemDetail()}>
          {detail}
        </span>
      ) : null}
      {/* Touch has no hover and a tap picks the row, so there the hint is a second line instead. */}
      {tooltip ? (
        <span
          data-slot="select-item-hint"
          className="hidden basis-full text-muted-foreground [contain:inline-size] pointer-coarse:block in-[[data-slot=select-item]:has([data-slot=select-item-text]>svg:first-child,[data-slot=select-item-text]>span:first-child>svg:first-child)]:pl-[calc(1em+--spacing(2))]"
        >
          <span className="block text-xs text-pretty">{tooltip}</span>
        </span>
      ) : null}
    </SelectPrimitive.Item>
  )

  if (!tooltip) return item

  return (
    <Tooltip auto content={tooltip} placement={tooltipPlacement} offset={[0, 8]}>
      {item}
    </Tooltip>
  )
}

export function SelectLabel({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Label>) {
  const slots = selectVariants({ panel: React.useContext(SelectPanelContext).panel })
  return (
    <SelectPrimitive.Label
      data-slot="select-label"
      className={slots.label({ className })}
      {...props}
    />
  )
}

export function SelectSeparator({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Separator>) {
  const slots = selectVariants()
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={slots.separator({ className })}
      {...props}
    />
  )
}

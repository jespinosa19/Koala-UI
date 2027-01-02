"use client"

import * as React from "react"
import { Select as SelectPrimitive } from "radix-ui"
import { CaretDown, Check } from "@/lib/icons"

import { tv, type VariantProps } from "@/lib/tv"
import { hitCoarse, hitY } from "@/lib/hit-area"
import { cn } from "@/lib/utils"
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
  "not-data-ready:[clip-path:var(--select-shut)] data-[state=closed]:[clip-path:var(--select-shut)]",
  "motion-reduce:[clip-path:none]!",
]

const INVALID_OPEN = "aria-[invalid=true]:data-[state=open]:destructive-ring"

export const selectVariants = tv({
  slots: {
    trigger: [
      "group flex w-full cursor-pointer items-center justify-between gap-1.5 border border-input",
      "bg-[var(--surface,var(--background))] px-3.5 text-sm pointer-coarse:text-base font-normal text-left text-foreground shadow-xs",
      "transition-[border-color,box-shadow,scale] duration-fast ease-out",
      "hover:border-ring/50",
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
      "relative z-50 min-w-[var(--radix-select-trigger-width)] overflow-hidden",
      "pointer-coarse:has-[[data-slot=select-item-hint]]:min-w-[max(var(--radix-select-trigger-width),--spacing(56))]",
      "rounded-lg bg-popover text-popover-foreground shadow-lg ring-1 ring-inset ring-popover-edge [--surface:var(--popover)]",
      "motion-reduce-fade data-[state=closed]:pointer-events-none data-[state=closed]:animate-presence-hold data-[state=closed]:opacity-0",
    ],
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
          "hover:border-transparent hover:bg-muted hover:text-foreground data-[state=open]:bg-muted data-[state=open]:text-foreground",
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
          "transition-[border-color,border-radius,background-color,box-shadow]",
          "data-[state=open]:border-popover-edge data-[state=open]:bg-popover",
          "data-[state=open]:data-[panel-side=bottom]:rounded-b-none data-[state=open]:data-[panel-side=bottom]:border-b-transparent",
          "data-[state=open]:data-[panel-side=top]:rounded-t-none data-[state=open]:data-[panel-side=top]:border-t-transparent",
        ],
        content: [
          UNFOLDS,
          "w-(--radix-select-trigger-width) rounded-[var(--select-corner,var(--radius-md))]",
          "data-[side=bottom]:rounded-t-none data-[side=bottom]:[clip-path:inset(0_--spacing(-12)_--spacing(-12))] data-[side=bottom]:[--select-shut:inset(0_--spacing(-12)_100%)]",
          "data-[side=top]:rounded-b-none data-[side=top]:[clip-path:inset(--spacing(-12)_--spacing(-12)_0)] data-[side=top]:[--select-shut:inset(100%_--spacing(-12)_0)]",
        ],
        item: [
          "rounded-sm pr-2 not-first:mt-0.5 has-data-[slot=select-item-detail]:pr-2",
          "data-[state=checked]:bg-foreground/6 data-[state=checked]:font-medium data-[state=checked]:focus:bg-foreground/11",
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

function SelectUnfold() {
  const ref = React.useRef<HTMLSpanElement>(null)
  React.useLayoutEffect(() => {
    const content = ref.current?.closest<HTMLElement>("[data-slot=select-content]")
    if (!content) return
    let observer: MutationObserver | undefined
    const frame = requestAnimationFrame(() => {
      const box = content.getBoundingClientRect()
      const row = content.querySelector("[data-slot=select-item][data-state=checked]")?.getBoundingClientRect()
      if (row) {
        content.style.setProperty("--select-above", `${Math.max(0, row.top - box.top)}px`)
        content.style.setProperty("--select-below", `${Math.max(0, box.bottom - row.bottom)}px`)
      }
      const trigger = document.querySelector<HTMLElement>(`[aria-controls="${CSS.escape(content.id)}"]`)
      if (trigger) {
        const { borderTopLeftRadius: top, borderBottomLeftRadius: bottom } = getComputedStyle(trigger)
        content.style.setProperty("--select-corner", parseFloat(top) > parseFloat(bottom) ? top : bottom)
      }
      const placeSide = () => {
        if (trigger && content.dataset.side) trigger.dataset.panelSide = content.dataset.side
      }
      placeSide()
      observer = new MutationObserver(placeSide)
      observer.observe(content, { attributes: true, attributeFilter: ["data-side"] })
      void getComputedStyle(content).clipPath
      content.dataset.ready = ""
    })
    return () => {
      cancelAnimationFrame(frame)
      observer?.disconnect()
    }
  }, [])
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
  onPointerDownOutside,
  onCloseAutoFocus,
  onFocus,
  ...props
}: SelectContentProps) {
  const { panel: asked, picked } = React.useContext(SelectPanelContext)
  const panel = asked === "over" && !picked ? "floating" : asked
  const slots = selectVariants({ panel })
  const position = positionProp ?? (panel === "over" ? "item-aligned" : "popper")
  const sideOffset = sideOffsetProp ?? (panel === "joined" ? -1 : 6)
  const input = React.useRef<"keyboard" | "pointer">("pointer")
  const trigger = React.useRef<HTMLElement | null>(null)
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        data-slot="select-content"
        data-panel={panel}
        position={position}
        sideOffset={sideOffset}
        onFocus={(event) => {
          onFocus?.(event)
          const id = event.currentTarget.id
          if (!trigger.current?.isConnected && id) {
            trigger.current = document.querySelector<HTMLElement>(`[aria-controls="${CSS.escape(id)}"]`)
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
        onPointerDownOutside={(event) => {
          input.current = "pointer"
          onPointerDownOutside?.(event)
        }}
        onCloseAutoFocus={(event) => {
          onCloseAutoFocus?.(event)
          const target = trigger.current
          trigger.current = null
          if (event.defaultPrevented || input.current === "keyboard" || !target?.isConnected) return
          event.preventDefault()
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
        {panel === "floating" ? null : <SelectUnfold />}
        <SelectPrimitive.ScrollUpButton className={slots.scrollButton({ className: "top-0" })}>
          <CaretDown weight="bold" className="size-4 rotate-180" />
        </SelectPrimitive.ScrollUpButton>
        <SelectPrimitive.Viewport
          className={cn(
            "scroll-fade scroll-py-10 p-1",
            position === "popper" && "w-full min-w-[var(--radix-select-trigger-width)]",
          )}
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

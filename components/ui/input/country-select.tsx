"use client"

import * as React from "react"
import { Popover } from "radix-ui"
import { CaretDown, Check, MagnifyingGlass } from "@/lib/icons"

import { tv, type VariantProps } from "@/lib/tv"
import { isPickKey, listMoveFor, moveIndex } from "@/lib/listbox"
import { hitCoarse, hitY } from "@/lib/hit-area"
import { cn } from "@/lib/utils"
import { useControlSize } from "@/lib/surface"
import { useFieldContext } from "@/lib/field-context"
import { InputRoot, InputField, InputPrefix } from "./input"
import { COUNTRIES, COUNTRY_BY_ISO2, type Country } from "./countries"

type FlagArtSet = Record<
  string,
  React.ComponentType<{ className?: string; preserveAspectRatio?: string }>
>

type FlagArtLoad = Promise<FlagArtSet> & { status?: string; value?: FlagArtSet }

let flagArtLoad: FlagArtLoad | undefined

function loadFlagArt(): Promise<FlagArtSet> {
  if (!flagArtLoad) {
    const load: FlagArtLoad = import("country-flag-icons/react/3x2").then(
      (flags) => flags as unknown as FlagArtSet,
    )
    load.status = "pending"
    load.then((art) => {
      load.status = "fulfilled"
      load.value = art
    })
    flagArtLoad = load
  }
  return flagArtLoad
}

if (typeof window === "undefined") void loadFlagArt()

function FlagArt({ code, className }: { code: string; className?: string }) {
  const Art = React.use(loadFlagArt())[code]
  return Art ? <Art className={className} preserveAspectRatio="xMidYMid slice" /> : null
}

const countrySelectVariants = tv({
  slots: {
    trigger: [
      "group flex w-full cursor-pointer items-center justify-between gap-2 border border-key-edge border-t-key-edge-top",
      "bg-key-field [--placeholder:var(--key-placeholder)] text-left text-foreground shadow-key",
      "transition-[border-color,background-color,box-shadow] duration-fast ease-out",
      "hover:bg-key-field-hover disabled:shadow-none",
      "outline-none focus-visible:border-field-focus focus-visible:focus-ring",
      "data-[state=open]:border-field-focus data-[state=open]:focus-ring",
      "disabled:cursor-not-allowed disabled:opacity-50",
      "aria-[invalid=true]:border-destructive aria-[invalid=true]:focus-visible:destructive-ring aria-[invalid=true]:data-[state=open]:destructive-ring",
    ],
    value: "flex min-w-0 items-center gap-2",
    valueText: "truncate",
    placeholder: "text-muted-foreground",
    chevron: [
      "size-4 shrink-0 text-muted-foreground",
      "caret-turn-fast",
      "group-data-[state=open]:rotate-180",
    ],
    content: [
      "z-50 w-[var(--radix-popover-trigger-width)] overflow-hidden origin-(--radix-popover-content-transform-origin) rounded-md bg-popover text-popover-foreground shadow-lg ring-1 ring-inset ring-popover-edge [--surface:var(--popover)]",
      "starting:opacity-0 starting:scale-97",
      "data-[state=closed]:pointer-events-none data-[state=closed]:animate-presence-hold data-[state=closed]:opacity-0 data-[state=closed]:scale-97",
      "data-[side=bottom]:starting:-translate-y-1 data-[side=top]:starting:translate-y-1",
      "transition-[opacity,scale,translate] duration-fast data-[state=closed]:duration-[calc(var(--duration-fast)*0.7)] ease-out motion-reduce-fade",
    ],
    list: "max-h-64 overflow-y-auto overscroll-contain p-1.5",
    option: [
      "flex w-full cursor-pointer select-none items-center gap-2 rounded-sm py-2 pl-2 pr-7 text-left text-sm",
      "outline-none transition-colors duration-fast ease-out",
      "data-[active=true]:bg-menu-highlight data-[active=true]:text-accent-foreground",
      "[content-visibility:auto] [contain-intrinsic-size:auto_2.25rem]",
    ],
    optionName: "flex-1 truncate",
    check: "size-4 shrink-0 text-foreground",
    empty: "px-3 py-6 text-center text-sm text-muted-foreground",
  },
  variants: {
    size: {
      sm: { trigger: `h-control-sm rounded-md px-2.5 text-sm pointer-coarse:text-base ${hitY}` },
      md: { trigger: `h-control-md rounded-[calc(var(--radius)*0.8333)] px-3 text-sm pointer-coarse:text-base ${hitCoarse}` },
      lg: { trigger: `h-control-lg rounded-[calc(var(--radius)*0.9167)] px-3.5 text-sm pointer-coarse:text-base ${hitCoarse}` },
    },
  },
  defaultVariants: { size: "md" },
})

function CountryFlag({ iso2, className }: { iso2: string; className?: string }) {
  return (
    <span
      className={cn(
        "relative inline-flex size-5 shrink-0 overflow-hidden rounded-full",
        "after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:ring-1 after:ring-inset after:ring-media-edge",
        className,
      )}
      aria-hidden="true"
    >
      <React.Suspense fallback={null}>
        <FlagArt code={iso2} className="size-full" />
      </React.Suspense>
    </span>
  )
}

export interface CountrySelectProps extends VariantProps<typeof countrySelectVariants> {
  value?: string
  defaultValue?: string
  onValueChange?: (iso2: string) => void
  hasError?: boolean
  disabled?: boolean
  placeholder?: string
  searchPlaceholder?: string
  name?: string
  id?: string
  className?: string
  "aria-label"?: string
  "aria-describedby"?: string
}

export function CountrySelect({
  value,
  defaultValue,
  onValueChange,
  size,
  hasError,
  disabled,
  placeholder = "Select country",
  searchPlaceholder = "Search countries…",
  name,
  id,
  className,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
}: CountrySelectProps) {
  const resolvedSize = useControlSize(size)
  const slots = countrySelectVariants({ size: resolvedSize })
  const field = useFieldContext()
  const resolvedDisabled = disabled ?? field?.disabled ?? false

  const isControlled = value !== undefined
  const [internal, setInternal] = React.useState(defaultValue ?? "")
  const activeIso = isControlled ? value! : internal
  const selected: Country | undefined = activeIso ? COUNTRY_BY_ISO2[activeIso] : undefined

  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [activeIndex, setActiveIndex] = React.useState(0)
  const searchRef = React.useRef<HTMLInputElement>(null)
  const optionRefs = React.useRef<(HTMLButtonElement | null)[]>([])
  const listboxId = React.useId()

  const results = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return COUNTRIES
    return COUNTRIES.filter(
      (c) => c.name.toLowerCase().includes(q) || c.iso2.toLowerCase() === q,
    )
  }, [query])

  function selectCountry(iso2: string) {
    if (!isControlled) setInternal(iso2)
    onValueChange?.(iso2)
    setOpen(false)
  }

  function handleOpenChange(next: boolean) {
    setOpen(next)
    if (next) {
      setQuery("")
      const idx = COUNTRIES.findIndex((c) => c.iso2 === activeIso)
      setActiveIndex(idx === -1 ? 0 : idx)
    }
  }

  React.useEffect(() => {
    optionRefs.current[activeIndex]?.scrollIntoView({ block: "nearest" })
  }, [activeIndex, results])

  function onSearchKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    const to = listMoveFor(e.nativeEvent)
    if (to && results.length > 0) {
      e.preventDefault()
      setActiveIndex((i) => moveIndex(i, results.length, to))
    } else if (isPickKey(e.nativeEvent)) {
      e.preventDefault()
      const picked = results[activeIndex]
      if (picked) selectCountry(picked.iso2)
    }
  }

  return (
    <Popover.Root open={open} onOpenChange={handleOpenChange}>
      <Popover.Trigger asChild>
        <button
          type="button"
          data-slot="country-select-trigger"
          id={id ?? field?.id}
          disabled={resolvedDisabled}
          aria-label={ariaLabel ?? (selected ? `Country: ${selected.name}` : placeholder)}
          aria-describedby={ariaDescribedBy ?? field?.describedBy}
          aria-invalid={field?.hasError || hasError || undefined}
          role="combobox"
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-controls={listboxId}
          className={slots.trigger({ className })}
        >
          {selected ? (
            <span className={slots.value()}>
              <CountryFlag iso2={selected.iso2} />
              <span className={slots.valueText()}>{selected.name}</span>
            </span>
          ) : (
            <span className={slots.placeholder()}>{placeholder}</span>
          )}
          <CaretDown weight="bold" className={slots.chevron()} aria-hidden="true" />
        </button>
      </Popover.Trigger>

      {name ? <input type="hidden" name={name} value={activeIso} /> : null}

      <Popover.Portal>
        <Popover.Content
          data-slot="country-select-content"
          align="start"
          sideOffset={6}
          collisionPadding={8}
          className={slots.content()}
          onOpenAutoFocus={(e) => {
            e.preventDefault()
            searchRef.current?.focus()
          }}
        >
          <div className="border-b border-border p-1.5">
            <InputRoot size="sm">
              <InputPrefix>
                <MagnifyingGlass weight="bold" />
              </InputPrefix>
              <InputField
                ref={searchRef}
                placeholder={searchPlaceholder}
                value={query}
                aria-label="Search countries"
                aria-controls={listboxId}
                aria-activedescendant={results[activeIndex] ? `${listboxId}-${results[activeIndex].iso2}` : undefined}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setActiveIndex(0)
                }}
                onKeyDown={onSearchKeyDown}
              />
            </InputRoot>
          </div>

          <div id={listboxId} role="listbox" aria-label="Countries" className={slots.list()}>
            {results.length === 0 ? (
              <p className={slots.empty()}>No countries found.</p>
            ) : (
              results.map((c, i) => {
                const isSelected = c.iso2 === activeIso
                return (
                  <button
                    key={c.iso2}
                    id={`${listboxId}-${c.iso2}`}
                    ref={(el) => {
                      optionRefs.current[i] = el
                    }}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    data-active={i === activeIndex}
                    className={slots.option()}
                    onPointerMove={() => setActiveIndex(i)}
                    onClick={() => selectCountry(c.iso2)}
                  >
                    <CountryFlag iso2={c.iso2} />
                    <span className={slots.optionName()}>{c.name}</span>
                    {isSelected ? (
                      <Check weight="bold" className={slots.check()} aria-hidden="true" />
                    ) : null}
                  </button>
                )
              })
            )}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}

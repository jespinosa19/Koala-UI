"use client"

import * as React from "react"

const TouchContext = React.createContext(false)
TouchContext.displayName = "TouchContext"

export function TouchProvider({ children }: { children: React.ReactNode }) {
  return (
    <TouchContext.Provider value={true}>
      <div data-touch="" className="contents">
        {children}
      </div>
    </TouchContext.Provider>
  )
}

export function useTouch(): boolean {
  return React.useContext(TouchContext)
}

export type Domain = "application" | "marketing"

const DomainContext = React.createContext<Domain>("application")
DomainContext.displayName = "DomainContext"

export function DomainProvider({ domain, children }: { domain: Domain; children: React.ReactNode }) {
  return <DomainContext.Provider value={domain}>{children}</DomainContext.Provider>
}

export function useDomain(): Domain {
  return React.useContext(DomainContext)
}

export type ControlSize = "sm" | "md" | "lg"

export type ButtonSize = "2xs" | "xs" | ControlSize | "xl"

const ControlSizeContext = React.createContext<ButtonSize | null>(null)
ControlSizeContext.displayName = "ControlSizeContext"

export function ControlSizeProvider({
  size,
  children,
}: {
  size: ButtonSize
  children: React.ReactNode
}) {
  return <ControlSizeContext.Provider value={size}>{children}</ControlSizeContext.Provider>
}

export function ContainerControlSize({ children }: { children: React.ReactNode }) {
  const domain = React.useContext(DomainContext)
  if (domain !== "application") return children
  return <ControlSizeProvider size="xs">{children}</ControlSizeProvider>
}

function toControlSize(size: ButtonSize): ControlSize {
  if (size === "xl") return "lg"
  if (size === "xs" || size === "2xs") return "sm"
  return size
}

export function useControlSizeContext(): ControlSize | null {
  const size = React.useContext(ControlSizeContext)
  return size ? toControlSize(size) : null
}

export function useControlSize(size?: ControlSize): ControlSize {
  const contextSize = React.useContext(ControlSizeContext)
  const domain = React.useContext(DomainContext)
  if (size) return size
  if (contextSize) return toControlSize(contextSize)
  return domain === "marketing" ? "md" : "sm"
}

export function useButtonSize(size?: ButtonSize): ButtonSize {
  const contextSize = React.useContext(ControlSizeContext)
  const domain = React.useContext(DomainContext)
  const touch = React.useContext(TouchContext)
  const resolved = size ?? contextSize ?? (domain === "marketing" ? "md" : "xs")
  return touch && (resolved === "xs" || resolved === "2xs") ? "sm" : resolved
}

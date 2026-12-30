import { tv } from "@/lib/tv"
import * as React from "react"
import { hitBox, hitCoarse, hitX } from "@/lib/hit-area"

const isIcon = (node: React.ReactNode) =>
  React.isValidElement(node) && node.type !== React.Fragment && (typeof node.type !== "string" || node.type === "svg")

export function buttonIconSides(children: React.ReactNode, { asChild = false, iconOnly = false } = {}) {
  if (iconOnly) return {}
  const own = asChild && React.isValidElement<{ children?: React.ReactNode }>(children) ? children.props.children : children
  const nodes = React.Children.toArray(own)
  if (nodes.length < 2) return {}
  return {
    "data-icon-start": isIcon(nodes[0]) || undefined,
    "data-icon-end": isIcon(nodes[nodes.length - 1]) || undefined,
  }
}

export const buttonVariants = tv({
  base: [
    "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap select-none [-webkit-touch-callout:none] rounded-[var(--button-radius,var(--button-corner))] text-sm font-medium",
    "transition duration-fast ease-out",
    "outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    "disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  variants: {
    variant: {
      primary: "bg-brand text-brand-foreground shadow-xs hover:bg-brand/90",
      secondary:
        "bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80",
      neutral: "bg-foreground text-background shadow-xs hover:bg-foreground/85",
      outline:
        "border border-input bg-transparent shadow-xs hover:bg-accent hover:text-accent-foreground",
      ghost: "hover:bg-accent hover:text-accent-foreground",
      // A ghost that steps back: muted at rest, full ink under the pointer. For the secondary
      // icon actions of a row or a card (remove, edit, more).
      subtle: "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
      overlay:
        "border border-white/15 bg-black/45 text-white shadow-xs hover:bg-black/65 hover:text-white focus-visible:ring-white focus-visible:ring-offset-transparent",
      destructive:
        "bg-destructive/10 text-destructive-strong shadow-xs hover:bg-destructive/20 focus-visible:ring-destructive/40",
      destructiveGhost:
        "text-destructive hover:bg-destructive/10 focus-visible:ring-destructive/40",
      link: "text-primary underline-offset-4 hover:underline",
    },
    size: {
      "2xs": "h-5 [--button-corner:var(--radius-sm)] in-[form:not([data-slot=popover-content]_*)]:rounded-[var(--button-corner)] gap-1 px-1.5 text-xs data-icon-start:ps-1 data-icon-end:pe-1 [&_svg:not([class*='size-'])]:size-3",
      xs: "h-7 [--button-corner:calc(var(--radius)*0.6667)] in-[form:not([data-slot=popover-content]_*)]:rounded-[var(--button-corner)] px-2 data-icon-start:ps-1.5 data-icon-end:pe-1.5",
      sm: "h-control-sm [--button-corner:var(--radius-md)] in-[form:not([data-slot=popover-content]_*)]:rounded-[var(--button-corner)] px-2.5 data-icon-start:ps-2 data-icon-end:pe-2",
      md: "h-control-md [--button-corner:calc(var(--radius)*0.8333)] in-[form:not([data-slot=popover-content]_*)]:rounded-[var(--button-corner)] px-3 data-icon-start:ps-2.5 data-icon-end:pe-2.5",
      lg: "h-control-lg [--button-corner:calc(var(--radius)*0.9167)] in-[form:not([data-slot=popover-content]_*)]:rounded-[var(--button-corner)] px-3.5 data-icon-start:ps-3 data-icon-end:pe-3",
      xl: "h-control-xl [--button-corner:var(--radius-lg)] in-[form:not([data-slot=popover-content]_*)]:rounded-[var(--button-corner)] px-4 text-base data-icon-start:ps-3.5 data-icon-end:pe-3.5 [&_svg:not([class*='size-'])]:size-5",
    },
    iconOnly: {
      true: "",
      false: "",
    },
    tone: {
      default: "",
      onMedia: "focus-visible:ring-white focus-visible:ring-offset-transparent",
      onInverse: "focus-visible:ring-background focus-visible:ring-offset-transparent",
    },
    touch: {
      true: "[&_svg:not([class*='size-'])]:size-5",
      false: "",
    },
  },
  compoundVariants: [
    { tone: "onMedia", variant: ["primary", "secondary", "neutral"], className: "bg-white text-neutral-950 shadow-xs hover:bg-white/90" },
    { tone: "onMedia", variant: "outline", className: "border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white" },
    { tone: "onMedia", variant: "ghost", className: "text-white hover:bg-white/20 hover:text-white" },
    { tone: "onInverse", variant: ["primary", "secondary", "neutral"], className: "bg-background text-foreground shadow-xs hover:bg-background/90" },
    { tone: "onInverse", variant: "outline", className: "border-background/25 bg-transparent text-background hover:bg-background/10 hover:text-background" },
    { tone: "onInverse", variant: "ghost", className: "text-background hover:bg-background/20 hover:text-background" },
    { size: "2xs", iconOnly: true, className: `w-5 gap-0 rounded-[var(--radius-sm)] px-0 [&_svg:not([class*='size-'])]:size-3 ${hitBox}` },
    { size: "xs", iconOnly: true, className: `w-7 gap-0 rounded-[calc(var(--radius)*0.6667)] px-0 [&_svg:not([class*='size-'])]:size-4 ${hitBox}` },
    { size: "sm", iconOnly: true, className: `w-control-sm gap-0 rounded-[var(--radius-md)] px-0 [&_svg:not([class*='size-'])]:size-4.5 ${hitBox}` },
    { size: "md", iconOnly: true, className: `w-control-md gap-0 rounded-[calc(var(--radius)*0.8333)] px-0 [&_svg:not([class*='size-'])]:size-5` },
    { size: "lg", iconOnly: true, className: `w-control-lg gap-0 rounded-[calc(var(--radius)*0.9167)] px-0 [&_svg:not([class*='size-'])]:size-5.5` },
    { size: "xl", iconOnly: true, className: `w-control-xl gap-0 rounded-[var(--radius-lg)] px-0 [&_svg:not([class*='size-'])]:size-6` },
    { size: "sm", iconOnly: true, touch: true, className: "[&_svg:not([class*='size-'])]:size-5" },

    { size: ["2xs", "xs", "sm"], iconOnly: false, className: hitX },
    { size: ["md", "lg"], className: hitCoarse },

    { tone: "default", variant: ["outline", "ghost", "subtle"], className: "[&[aria-haspopup]]:aria-expanded:bg-accent [&[aria-haspopup]]:aria-expanded:text-accent-foreground" },
    { tone: "onMedia", variant: "outline", className: "[&[aria-haspopup]]:aria-expanded:bg-white/10" },
    { tone: "onMedia", variant: "ghost", className: "[&[aria-haspopup]]:aria-expanded:bg-white/20" },
    { tone: "onInverse", variant: "outline", className: "[&[aria-haspopup]]:aria-expanded:bg-background/10" },
    { tone: "onInverse", variant: "ghost", className: "[&[aria-haspopup]]:aria-expanded:bg-background/20" },

    { touch: true, tone: "default", variant: "primary", className: "active:bg-brand/90" },
    { touch: true, tone: "default", variant: "secondary", className: "active:bg-secondary/80" },
    { touch: true, tone: "default", variant: "neutral", className: "active:bg-foreground/85" },
    { touch: true, tone: "default", variant: ["outline", "ghost", "subtle"], className: "active:bg-accent active:text-accent-foreground" },
    { touch: true, tone: "default", variant: "overlay", className: "active:bg-black/65" },
    { touch: true, tone: "default", variant: "destructive", className: "active:bg-destructive/20" },
    { touch: true, tone: "default", variant: "destructiveGhost", className: "active:bg-destructive/10" },
  ],
  defaultVariants: {
    variant: "primary",
    size: "md",
    iconOnly: false,
    tone: "default",
    touch: false,
  },
})

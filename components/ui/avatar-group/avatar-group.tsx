"use client"

import * as React from "react"

import { tv, type VariantProps } from "@/lib/tv"
import { AvatarRoot, AvatarFallback } from "@/components/ui/avatar"
import { Tooltip, TooltipGroup } from "@/components/ui/tooltip"
import { useLabels } from "@/lib/labels"

export const avatarGroupVariants = tv({
  base: [
    "flex items-center",
    "[--avatar-group-hole:calc(var(--avatar-group-size)/2_+_var(--spacing)*0.5)]",
    "[&>[data-slot=avatar]]:z-0 [&>[data-slot=avatar]]:ring-2 [&>[data-slot=avatar]]:ring-background",
    "[&>[data-slot=avatar]:has(+[data-slot=avatar])]:[mask-image:radial-gradient(circle_at_var(--avatar-group-next)_50%,transparent_var(--avatar-group-hole),black_calc(var(--avatar-group-hole)_+_0.5px))]",
    "[@media(hover:hover)]:[&>[data-slot=avatar]:hover]:z-10 [@media(hover:hover)]:[&>[data-slot=avatar]:hover]:mask-none",
    "[&>[data-slot=avatar]:focus-visible]:z-10 [&>[data-slot=avatar]:focus-visible]:mask-none",
  ],
  variants: {
    size: {
      xs: "-space-x-1.5 [--avatar-group-size:--spacing(6)] [--avatar-group-next:--spacing(7.5)]",
      sm: "-space-x-2 [--avatar-group-size:--spacing(8)] [--avatar-group-next:--spacing(10)]",
      md: "-space-x-2.5 [--avatar-group-size:--spacing(10)] [--avatar-group-next:--spacing(12.5)]",
      lg: "-space-x-3.5 [--avatar-group-size:--spacing(12)] [--avatar-group-next:--spacing(14.5)]",
      xl: "-space-x-4 [--avatar-group-size:--spacing(16)] [--avatar-group-next:--spacing(20)]",
    },
  },
  defaultVariants: {
    size: "md",
  },
})

type AvatarGroupSize = NonNullable<VariantProps<typeof avatarGroupVariants>["size"]>

export interface AvatarGroupProps extends React.ComponentProps<"div"> {
  size?: AvatarGroupSize
  max?: number
  total?: number
  renderOverflow?: (overflow: number) => React.ReactNode
  overflowNames?: React.ReactNode[]
}

const OVERFLOW_LIST_MAX = 12

function nameOf(child: React.ReactNode): React.ReactNode {
  if (!React.isValidElement<{ content?: React.ReactNode; "aria-label"?: string }>(child)) return null
  return child.props.content ?? child.props["aria-label"] ?? null
}

export function AvatarGroup({
  className,
  size = "md",
  max,
  total,
  renderOverflow,
  overflowNames,
  children,
  ...props
}: AvatarGroupProps) {
  const labels = useLabels()
  const items = React.Children.toArray(children)
  const shown = max != null ? items.slice(0, max) : items
  const overflow = Math.max(0, (total ?? items.length) - shown.length)
  const names = [...items.slice(shown.length).map(nameOf), ...(overflowNames ?? [])].filter(
    (name) => name != null && name !== false && name !== "",
  )
  const listed = names.slice(0, names.length > OVERFLOW_LIST_MAX ? OVERFLOW_LIST_MAX - 1 : OVERFLOW_LIST_MAX)
  const unlisted = overflow - listed.length

  const chip = (
    <AvatarRoot
      size={size}
      aria-label={labels.moreCount(overflow)}
      tabIndex={listed.length > 0 ? 0 : undefined}
      className="outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
    >
      <AvatarFallback maxInitials={4} className="tabular-nums">
        {`+${overflow}`}
      </AvatarFallback>
    </AvatarRoot>
  )

  return (
    <div data-slot="avatar-group" className={avatarGroupVariants({ size, className })} {...props}>
      <TooltipGroup>
        {shown}
        {overflow > 0 &&
          (renderOverflow ? (
            renderOverflow(overflow)
          ) : listed.length > 0 ? (
            <Tooltip
              content={
                <ul className="flex flex-col gap-0.5 py-0.5 text-left">
                  {listed.map((name, index) => (
                    <li key={index}>{name}</li>
                  ))}
                  {unlisted > 0 && <li className="tabular-nums opacity-70">{labels.moreCount(unlisted)}</li>}
                </ul>
              }
            >
              {chip}
            </Tooltip>
          ) : (
            chip
          ))}
      </TooltipGroup>
    </div>
  )
}

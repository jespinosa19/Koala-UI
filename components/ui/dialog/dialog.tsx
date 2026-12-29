"use client"

import * as React from "react"
import { useLabels } from "@/lib/labels"
import { Dialog as DialogPrimitive } from "radix-ui"
import { X } from "@/lib/icons"

import { ContainerControlSize, ControlSizeProvider } from "@/lib/surface"
import { cn } from "@/lib/utils"
import { tv, type VariantProps } from "@/lib/tv"
import { hitBoxPositioned } from "@/lib/hit-area"
import { useFocusReturn } from "@/lib/focus-return"
import { Stepper, type StepperProps } from "@/components/ui/stepper"

export const dialogVariants = tv({
  slots: {
    overlay: [
      "fixed inset-0 z-50 bg-black/50",
      "data-stacked:bg-black/25",
      "transition-opacity duration-base ease-out starting:opacity-0",
      "data-[state=closed]:pointer-events-none data-[state=closed]:animate-presence-hold data-[state=closed]:opacity-0",
    ],
    positioner: [
      "fixed inset-0 z-50 flex items-center justify-center overflow-x-hidden overflow-y-auto p-4",
      "has-[>[data-slot=dialog-content][data-state=closed]]:pointer-events-none has-[>[data-slot=dialog-content][data-state=closed]]:animate-presence-hold",
    ],
    content: [
      "group/dialog relative grid w-full grid-cols-1 gap-3 rounded-xl bg-popover ring-1 ring-popover-edge p-4 text-popover-foreground",
      "[--surface:var(--popover)] [--dialog-inset:--spacing(4)]",
      "outline-none",
      "scale-[calc(1-0.1*var(--dialog-nested,0))] translate-y-[calc(var(--dialog-nested,0)*-0.75rem)]",
      "transition-[opacity,scale,translate] duration-base ease-out motion-reduce-fade",
      "starting:opacity-0 starting:scale-95",
      "data-[state=closed]:pointer-events-none data-[state=closed]:animate-presence-hold data-[state=closed]:opacity-0 data-[state=closed]:scale-95",
      "has-[[data-slot=dialog-body]]:flex has-[[data-slot=dialog-body]]:flex-col has-[[data-slot=dialog-body]]:max-h-[calc(100dvh-2rem)]",
    ],
    close: [
      "absolute inline-flex cursor-pointer items-center justify-center rounded-md",
      hitBoxPositioned,
      "text-muted-foreground transition-colors duration-fast ease-out",
      "hover:bg-accent hover:text-foreground",
      "outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background",
      "disabled:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
      "top-3.5 right-3 size-6",
      "group-has-[[data-slot=dialog-header][data-bordered]]/dialog:top-2 group-has-[[data-slot=dialog-header][data-bordered]]/dialog:right-2.5",
    ],
    header: "mb-2 flex flex-col gap-0.5 text-left [&:has(+[data-slot=dialog-footer])]:mb-0",
    stepper: "-mx-4 px-4 pb-3",
    body: "-mx-4 -my-1 min-h-0 flex-1 overflow-y-auto scroll-fade scroll-py-10 px-4 py-1",
    footer: "mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
    title: "text-base leading-5 font-medium text-balance",
    description: "text-sm text-pretty text-muted-foreground",
    icon: "-mb-1 text-muted-foreground [&_svg]:size-5 [&_svg]:shrink-0",
  },
  variants: {
    size: {
      sm: { content: "max-w-sm" },
      md: { content: "max-w-[30rem]" },
      lg: { content: "max-w-2xl" },
      xl: { content: "max-w-4xl" },
      media: { content: "aspect-video max-w-[min(96vw,calc(92dvh*16/9))] overflow-hidden ring-0 bg-black" },
    },
    bordered: {
      true: {
        footer: [
          "[--dialog-footer:tray]",
          "group-has-[[data-slot=dialog-header][data-bordered]]/dialog:mt-1 group-has-[[data-slot=dialog-header][data-bordered]]/dialog:-mx-4 group-has-[[data-slot=dialog-header][data-bordered]]/dialog:-mb-4 group-has-[[data-slot=dialog-header][data-bordered]]/dialog:border-t group-has-[[data-slot=dialog-header][data-bordered]]/dialog:border-border group-has-[[data-slot=dialog-header][data-bordered]]/dialog:p-2.5",
        ],
      },
      false: {},
    },
    headerBordered: {
      true: {
        header: [
          "mb-0 flex-row items-center border-b border-border",
          "[&>[data-slot=dialog-icon]]:m-0 [&>[data-slot=dialog-icon]]:flex [&>[data-slot=dialog-icon]]:shrink-0 [&>[data-slot=dialog-icon]]:items-center [&>[data-slot=dialog-icon]]:justify-center",
          "[&>[data-slot=dialog-icon]]:rounded-lg [&>[data-slot=dialog-icon]]:bg-foreground/8 [&>[data-slot=dialog-icon]]:text-foreground",
          "[&_[data-slot=dialog-title]]:text-sm [&_[data-slot=dialog-title]]:leading-5 [&_[data-slot=dialog-title]]:font-medium",
          "-mx-4 -mt-4 gap-2 py-2 pr-10 pl-2.5 [&>[data-slot=dialog-icon]]:size-6 [&>[data-slot=dialog-icon]_svg]:size-4",
        ],
      },
      false: {},
    },
    variant: {
      default: {},
      alert: {
        overlay: "bg-black/25",
        content: "gap-4 rounded-lg p-0 pt-4 shadow-lg [--dialog-inset:0px]",
        header: "mb-0 gap-4 px-4",
        title: "text-lg leading-6",
        icon: "mb-0 px-4",
        stepper: "mx-0 px-4",
        body: "mx-0 my-0 px-4 py-0",
        footer: "mt-0 border-t border-border p-2",
      },
    },
    mobile: {
      sheet: {
        positioner: "max-sm:items-end max-sm:p-0",
        content: [
          "max-sm:max-w-none max-sm:max-h-[92dvh] max-sm:overflow-y-auto max-sm:overscroll-contain max-sm:rounded-b-none max-sm:ring-transparent max-sm:border-t max-sm:border-popover-edge",
          "max-sm:starting:translate-y-full max-sm:data-[state=closed]:translate-y-full",
          "max-sm:starting:scale-100 max-sm:data-[state=closed]:scale-100 max-sm:ease-drawer",
          "max-sm:pb-[calc(var(--spacing)*4+env(safe-area-inset-bottom))]",
        ],
      },
      center: {},
    },
  },
  compoundVariants: [
    {
      size: "media",
      class: {
        content: [
          "gap-0 p-0",
          "[&_iframe]:absolute [&_iframe]:inset-0 [&_iframe]:size-full",
          "[&_video]:absolute [&_video]:inset-0 [&_video]:size-full",
        ],
        close: "z-10 text-white/80 hover:bg-white/10 hover:text-white",
      },
    },
    {
      variant: "alert",
      size: "md",
      class: { content: "max-w-[27.5rem]" },
    },
    {
      variant: "alert",
      size: "sm",
      class: { content: "max-w-xs" },
    },
    {
      variant: "alert",
      mobile: "sheet",
      class: { content: "max-sm:pb-[env(safe-area-inset-bottom)] max-sm:shadow-none" },
    },
  ],
  defaultVariants: {
    variant: "default",
    size: "md",
    bordered: true,
    headerBordered: false,
    mobile: "sheet",
  },
})

type DialogStackEntry = { overlay: HTMLElement | null; positioner: HTMLElement | null }
const dialogStack = new Set<DialogStackEntry>()

function restackDialogs() {
  const open: HTMLElement[] = []
  for (const { overlay } of dialogStack) {
    if (overlay?.isConnected && overlay.getAttribute("data-state") === "open") open.push(overlay)
  }
  const follows = (a: Node, b: Node) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0
  for (const { overlay, positioner } of dialogStack) {
    if (overlay) overlay.toggleAttribute("data-stacked", open.some((o) => o !== overlay && follows(o, overlay)))
    if (positioner) {
      const above = open.filter((o) => follows(positioner, o)).length
      if (above > 0) positioner.style.setProperty("--dialog-nested", String(Math.min(above, 2)))
      else positioner.style.removeProperty("--dialog-nested")
    }
  }
}

export function useDialogStack() {
  const entryRef = React.useRef<DialogStackEntry | null>(null)
  const attach = React.useCallback((part: keyof DialogStackEntry, node: HTMLElement) => {
    const entry = (entryRef.current ??= { overlay: null, positioner: null })
    entry[part] = node
    dialogStack.add(entry)
    restackDialogs()
    return () => {
      if (entry[part] === node) entry[part] = null
      if (!entry.overlay && !entry.positioner) dialogStack.delete(entry)
      restackDialogs()
    }
  }, [])
  const overlayRef = React.useCallback(
    (node: HTMLElement | null) => {
      if (!node) return
      const detach = attach("overlay", node)
      const observer = new MutationObserver(restackDialogs)
      observer.observe(node, { attributes: true, attributeFilter: ["data-state"] })
      return () => {
        observer.disconnect()
        detach()
      }
    },
    [attach],
  )
  const positionerRef = React.useCallback(
    (node: HTMLElement | null) => (node ? attach("positioner", node) : undefined),
    [attach],
  )
  return { overlayRef, positionerRef }
}

type DialogVariant = NonNullable<VariantProps<typeof dialogVariants>["variant"]>

const DialogVariantContext = React.createContext<DialogVariant>("default")
DialogVariantContext.displayName = "DialogVariantContext"

function useDialogVariant(): DialogVariant {
  return React.useContext(DialogVariantContext)
}

export const Dialog = DialogPrimitive.Root

export const DialogTrigger = DialogPrimitive.Trigger

export const DialogClose = DialogPrimitive.Close

export interface DialogContentProps
  extends React.ComponentProps<typeof DialogPrimitive.Content>,
    Pick<VariantProps<typeof dialogVariants>, "size" | "mobile" | "variant"> {
  showClose?: boolean
  closeLabel?: string
}

export function DialogContent({
  className,
  children,
  size,
  mobile,
  variant = "default",
  showClose = variant !== "alert",
  closeLabel,
  style,
  onCloseAutoFocus,
  onPointerDownOutside,
  ...props
}: DialogContentProps) {
  const labels = useLabels()
  const focusReturn = useFocusReturn({ onCloseAutoFocus, onPointerDownOutside })
  const slots = dialogVariants({ size, mobile, variant })
  const { overlayRef, positionerRef } = useDialogStack()

  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay ref={overlayRef} data-slot="dialog-overlay" className={slots.overlay()} />
      <div ref={positionerRef} data-slot="dialog-positioner" className={slots.positioner()}>
        <DialogPrimitive.Content
          data-slot="dialog-content"
          data-variant={variant}
          className={slots.content({ className })}
          style={style}
          {...props}
          {...focusReturn.contentProps}
        >
          {focusReturn.marker}
          <DialogVariantContext.Provider value={variant}>
            {children}
          </DialogVariantContext.Provider>
          {showClose && (
            <DialogPrimitive.Close aria-label={closeLabel ?? labels.close} className={slots.close()}>
              <X weight="bold" />
            </DialogPrimitive.Close>
          )}
        </DialogPrimitive.Content>
      </div>
    </DialogPrimitive.Portal>
  )
}

export function DialogIcon({ className, ...props }: React.ComponentProps<"div">) {
  const slots = dialogVariants({ variant: useDialogVariant() })
  return <div data-slot="dialog-icon" className={slots.icon({ className })} {...props} />
}

export interface DialogHeaderProps extends React.ComponentProps<"div"> {
  bordered?: boolean
}

export function DialogHeader({ className, bordered = false, ...props }: DialogHeaderProps) {
  const slots = dialogVariants({ headerBordered: bordered, variant: useDialogVariant() })
  return (
    <div
      data-slot="dialog-header"
      data-bordered={bordered ? "" : undefined}
      className={slots.header({ className })}
      {...props}
    />
  )
}

export interface DialogStepperProps extends StepperProps {
  bordered?: boolean
}

export function DialogStepper({
  className,
  variant = "bars",
  bordered = variant !== "bars",
  orientation = "horizontal",
  ...props
}: DialogStepperProps) {
  const slots = dialogVariants({ variant: useDialogVariant() })
  return (
    <Stepper
      data-slot="dialog-stepper"
      variant={variant}
      orientation={orientation}
      className={slots.stepper({
        className: cn(
          bordered && "border-b border-border",
          variant === "bars" && "mx-0 px-0 pr-7 pb-2",
          className,
        ),
      })}
      {...props}
    />
  )
}

export function DialogBody({ className, ...props }: React.ComponentProps<"div">) {
  const slots = dialogVariants({ variant: useDialogVariant() })
  return <div data-slot="dialog-body" className={slots.body({ className })} {...props} />
}

export interface DialogFooterProps extends React.ComponentProps<"div"> {
  bordered?: boolean
}

export function DialogFooter({ className, children, bordered, ...props }: DialogFooterProps) {
  const variant = useDialogVariant()
  const slots = dialogVariants({ bordered, variant })
  return (
    <div data-slot="dialog-footer" className={slots.footer({ className })} {...props}>
      {variant === "alert" ? (
        <ControlSizeProvider size="xs">{children}</ControlSizeProvider>
      ) : (
        <ContainerControlSize>{children}</ContainerControlSize>
      )}
    </div>
  )
}

export function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  const slots = dialogVariants({ variant: useDialogVariant() })
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={slots.title({ className })}
      {...props}
    />
  )
}

export function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  const slots = dialogVariants({ variant: useDialogVariant() })
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={slots.description({ className })}
      {...props}
    />
  )
}

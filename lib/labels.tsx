"use client"

import * as React from "react"

import type { AgentStatus } from "@/lib/agent"

type EmptyLine = (copy: EmptyCopy) => string
const fixed = (text: string): EmptyLine => () => text

export interface EmptyCopy {
  thing?: string
  query?: string
  filter?: string
  hiddenCount?: number
}

export interface FieldConstraints {
  type?: string
  minLength?: string
  maxLength?: string
  min?: string
  max?: string
  step?: string
  title?: string
}

export const defaultLabels = {
  close: "Close",
  delete: "Delete",
  clear: "Clear",
  confirm: "Confirm",
  discardTitle: "Discard changes?",
  discardDescription: "Your edits will be lost.",
  discardConfirm: "Discard changes",
  discardCancel: "Keep editing",
  increase: "Increase",
  decrease: "Decrease",
  quantity: "Quantity",
  removeItem: "Remove item",
  unpin: "Unpin",
  pinnedBy: (name?: string) => (name ? `Pinned by ${name}` : "Pinned"),
  pinnedMessages: (count?: number) =>
    count == null ? "Pinned messages" : `${count} pinned ${count === 1 ? "message" : "messages"}`,
  closeTab: "Close tab",
  newTab: "New tab",
  pagination: "Pagination",
  previousPage: "Previous page",
  nextPage: "Next page",
  scrollBack: "Scroll back",
  scrollForward: "Scroll forward",
  goToPage: "Go to page",
  rowsPerPage: "Rows per page",
  keypad: "Keypad",
  keypadProgress: (length: number, maxLength?: number) =>
    maxLength != null ? `${length} of ${maxLength}` : `${length} entered`,
  keyboard: "On-screen keyboard",
  shift: "Shift",
  symbols: "Symbols",
  letters: "Letters",
  space: "Space",
  enter: "Enter",
  download: "Download",
  fileDownload: (name: string, status: "idle" | "downloading" | "done" | "error") =>
    status === "downloading"
      ? `Cancel download of ${name}`
      : status === "done"
        ? `${name} downloaded. Download again`
        : status === "error"
          ? `Try downloading ${name} again`
          : `Download ${name}`,
  print: "Print",
  file: "File",
  filePreview: "File preview",
  untitled: "Untitled",
  unchangedLines: (n: number) => `${n} unchanged ${n === 1 ? "line" : "lines"}`,
  showUnchangedLines: (n: number) => `Show ${n} unchanged ${n === 1 ? "line" : "lines"}`,
  unread: "Unread,",
  selectedCount: (count: number) => `${count} selected`,
  clearSelection: "Clear selection",
  selectAll: "Select all",
  empty: {
    empty: {
      title: ({ thing = "items" }: EmptyCopy): string => `No ${thing} yet`,
      description: ({ thing = "items" }: EmptyCopy): string => `New ${thing} show up here.`,
    },
    noResults: {
      title: ({ query }: EmptyCopy): string => (query ? `No results for “${query}”` : "No results"),
      description: fixed("Check the spelling or search more widely."),
    },
    filtered: {
      title: ({ thing = "items", filter, hiddenCount }: EmptyCopy): string =>
        hiddenCount ? `${hiddenCount} hidden by ${filter ?? "filters"}` : `No ${thing} match these filters`,
      description: ({ hiddenCount }: EmptyCopy): string => (hiddenCount ? "Clear the filter to see them." : "Clear the filters to see everything."),
    },
    done: {
      title: fixed("You're all caught up"),
      description: ({ thing = "items" }: EmptyCopy): string => `New ${thing} show up here.`,
    },
    noAccess: {
      title: ({ thing }: EmptyCopy): string => (thing ? `No access to ${thing}` : "You don't have access"),
      description: fixed("Ask an owner to share it with you."),
    },
    error: {
      title: ({ thing = "items" }: EmptyCopy): string => `Couldn't load ${thing}`,
      description: fixed("Check your connection and try again."),
    },
  },
  chartEmpty: "No data in this range",
  pages: "Pages",
  page: "Page",
  pageCount: (count: number) => `${count} ${count === 1 ? "page" : "pages"}`,
  showPages: "Show pages",
  hidePages: "Hide pages",
  loadingPreview: "Loading preview",
  previewUnavailable: "Preview unavailable",
  noPreview: "No preview for this file",
  play: "Play",
  pause: "Pause",
  seek: "Seek",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  fit: "Fit",
  fitToPage: "Fit to page",
  fitToWidth: "Fit to width",
  rotateLeft: "Rotate left",
  rotateRight: "Rotate right",
  fullScreen: "Full screen",
  exitFullScreen: "Exit full screen",
  soldOut: "Sold out",
  inOrder: (count: number) => `${count} in the order`,
  required: "Required",
  optional: "Optional",
  chooseRule: (min: number, max: number) =>
    max === 1 ? "Choose 1" : min > 0 && min === max ? `Choose ${min}` : min > 0 ? `Choose ${min} to ${max}` : `Up to ${max}`,
  addToOrder: "Add to order",
  without: "Without",
  agentStatus: {
    working: "Running",
    waiting: "Needs you",
    idle: "Idle",
    done: "Done",
    failed: "Failed",
    cancelled: "Cancelled",
  } as Record<AgentStatus, string>,
  agentStatusCount: (status: AgentStatus, count: number): string =>
    status === "working" ? "running" : status === "waiting" ? (count === 1 ? "needs you" : "need you") : status,
  agents: (count: number): string => (count === 1 ? "agent" : "agents"),
  retry: "Retry",
  tryAgain: "Try again",
  replyStopped: "This reply stopped before it finished. Try again.",
  recordCollapse: "Collapse",
  uploadFailed: "Couldn't upload. Remove it and try again.",
  uploadFailedRetry: "Couldn't upload",
  generationFailed: "Couldn't generate. Try again.",
  invalidEmail: "Enter an email like name@example.com",
  subscribeFailed: "Couldn't subscribe. Check your connection and try again.",
  feedbackFailed: "Feedback not sent. Check your connection and try again.",
  emailFailed: "Email not sent. Check your connection and try again.",
  paymentFailed: "Payment didn't go through. Check your card details and try again.",
  cardSaveFailed: "Card not saved. Check your card details and try again.",
  waitlistFailed: "Couldn't join the waitlist. Check your connection and try again.",
  saveFailed: "Changes not saved. Check your connection and try again.",
  promoCodeInvalid: "This code isn't active. Check the spelling or try another code.",
  fieldError: (failure: string | undefined, c: FieldConstraints): string => {
    if (failure === "valueMissing") return "Fill out this field."
    if (failure === "tooShort" && c.minLength) return `Use at least ${c.minLength} characters.`
    if (failure === "tooLong" && c.maxLength) return `Use ${c.maxLength} characters or fewer.`
    if (failure === "rangeUnderflow" && c.min) return `Enter ${c.min} or more.`
    if (failure === "rangeOverflow" && c.max) return `Enter ${c.max} or less.`
    if (failure === "stepMismatch" && c.step) return `Enter a value in steps of ${c.step}.`
    if (failure === "patternMismatch") return c.title ? `Use this format: ${c.title}` : "Check the format and try again."
    if (failure === "typeMismatch" && c.type === "email") return "Enter an email like name@example.com"
    if (failure === "typeMismatch" && c.type === "url") return "Enter a full link, starting with https://"
    if (failure === "badInput" && c.type === "number") return "Enter a number."
    return "Check this value and try again."
  },
  tags: "Tags",
  removeTag: (tag: string) => `Remove ${tag}`,
  invalidTag: "invalid",
  tagAdded: (tags: string[]) => (tags.length === 1 ? `${tags[0]} added` : `${tags.length} added`),
  tagRemoved: (tag: string) => `${tag} removed`,
  tagRejected: (tag: string, reason: "invalid" | "duplicate" | "max") =>
    reason === "duplicate" ? `${tag} is already in the list` : reason === "max" ? `Limit reached, ${tag} not added` : `${tag} not added`,
  call: {
    stage: "Call",
    controls: "Call controls",
    microphone: "Microphone",
    camera: "Camera",
    screen: "Screen",
    hand: "Hand",
    mute: "Mute",
    unmute: "Unmute",
    cameraOff: "Turn camera off",
    cameraOn: "Turn camera on",
    share: "Share screen",
    stopSharing: "Stop sharing",
    raiseHand: "Raise hand",
    lowerHand: "Lower hand",
    reactions: "Reactions",
    react: (emoji: string) => `React with ${emoji}`,
    devices: "Device settings",
    leave: "Leave call",
    pin: "Pin",
    unpin: "Unpin",
    options: "More options",
    muted: "Muted",
    speaking: "Speaking",
    handRaised: "Hand raised",
    connection: { good: "Good connection", fair: "Unstable connection", poor: "Poor connection" } as Record<"good" | "fair" | "poor", string>,
    copyLink: "Copy link",
    linkCopied: "Link copied",
    invite: "Invite",
    invited: "Invited",
    invitePlaceholder: "Name or email",
    accept: "Accept",
    decline: "Decline",
    incoming: "Incoming call",
    participants: "Participants",
    level: "Microphone level",
  },
  unsavedChanges: "Unsaved changes",
  saveBar: {
    changes: (count: number) => `${count} ${count === 1 ? "change" : "changes"}`,
    list: "Changes",
    save: "Save",
    discard: "Discard",
    undo: "Undo",
    saving: "Saving",
    saved: "Saved",
    discarded: "Changes discarded",
    error: "Not saved, try again",
    blocked: "Save or discard first",
    to: "to",
    undoChange: (label: string) => `Undo ${label}`,
    confirmUndo: (label: string, from?: string) => (from === undefined ? `Confirm, undo ${label}` : `Confirm, ${label} back to ${from}`),
    backTo: (from?: string) => (from === undefined ? "Undo this?" : `Back to ${from}?`),
  },
  loadMore: "Load more",
  loadingMore: "Loading more",
  moreCount: (count: number) => `${count} more`,
  loadMoreEnd: "You've reached the end",
  loadMoreStatus: (shown: React.ReactNode, total?: React.ReactNode): React.ReactNode => (
    <>
      Showing {shown}
      {total != null && <> of {total}</>}
    </>
  ),
  loadMoreLoaded: (added: number, shown: number, total?: number) =>
    `${added} more loaded. ${total != null ? `Showing ${shown} of ${total}` : `Showing ${shown}`}`,
  questionComposer: {
    region: "Questions from the assistant",
    pager: "Questions",
    previous: "Previous question",
    following: "Next question",
    position: (current: number, total: number) => `${current} of ${total}`,
    announce: (current: number, total: number, title: string) =>
      total > 1 ? `Question ${current} of ${total}: ${title}` : title,
    close: "Close questions",
    skip: "Skip",
    next: "Next",
    send: "Send",
    sendAll: "Send answers",
    other: "Something else",
    reason: "Pick one, write your own or skip",
    recommended: "Recommended",
    sent: "Answers sent",
  },
  whatsNew: {
    continue: "Continue",
    back: "Back",
    next: "Next",
    done: "Done",
    gotIt: "Got it",
    updates: (count: number) => `${count} ${count === 1 ? "update" : "updates"}`,
    sinceLastVisit: "since your last visit",
    closeUpdates: "Close updates",
  },
  kanban: {
    empty: "No cards",
    overLimit: "Over limit",
    limit: (limit: number) => ` of a limit of ${limit}`,
    help: "Press Space to pick the card up, then the arrow keys to move it.",
    position: (column: string, n: number, total: number) => `${column}, ${n} of ${total}`,
    lifted: (card: string, position: string) => `Picked up ${card}. ${position}. Arrow keys move it, Space drops it, Escape cancels.`,
    dropped: (card: string, position: string) => `Dropped ${card} in ${position}.`,
    cancelled: (card: string, position: string) => `${card} put back in ${position}.`,
  },
  slides: {
    deck: "Slides",
    slide: (n: number, total: number) => `Slide ${n} of ${total}`,
    present: "Present",
    exit: "Exit",
    previous: "Previous slide",
    next: "Next slide",
    grid: "Grid view",
    closeGrid: "Back to editor",
    presenter: "Presenter view",
    audience: "Audience view",
    notes: "Speaker notes",
    notesPlaceholder: "Add speaker notes",
    noNotes: "No notes for this slide",
    nextUp: "Next",
    end: "End of presentation",
    elapsed: "Elapsed",
    resetTimer: "Reset timer",
    moved: (n: number, total: number) => `Moved to position ${n} of ${total}`,
    presentFromHere: "Present from here",
    duplicate: "Duplicate",
    moveUp: "Move up",
    moveDown: "Move down",
    remove: "Delete",
    duplicated: "Slide duplicated",
    removed: "Slide deleted",
  },
  workflow: {
    canvas: "Workflow canvas",
    controls: "Canvas controls",
    select: "Select",
    hand: "Hand",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    resetZoom: "Reset to 100%",
    fit: "Fit to screen",
    tidy: "Tidy up",
    duplicate: "Duplicate",
    turnOff: "Turn off",
    turnOn: "Turn on",
    delete: "Delete",
    addLeft: "Add a step on the left",
    addRight: "Add a step on the right",
    addAbove: "Add a step above",
    addBelow: "Add a step below",
    undo: "Undo",
    redo: "Redo",
    inspector: "Step settings",
    closeInspector: "Close settings",
    expand: "Expand",
    collapse: "Collapse",
    palette: "Steps",
    searchSteps: "Search steps",
    noSteps: "No steps found",
    node: "node",
    connection: (from: string, to: string) => `Connection from ${from} to ${to}`,
    connect: "Drag to connect",
    addStep: "Add a step",
    insertStep: "Insert a step",
    noDescription: "No description",
    actions: "Step actions",
    resize: "Resize step",
    renameBranch: "Rename branch",
    issues: (count: number) => (count === 1 ? "1 issue" : `${count} issues`),
    noIssues: "No issues",
    issueUnconnected: "Nothing leads to this step",
    issueOpenExit: (port: string) => `The ${port} exit leads nowhere`,
    issueCycle: "This step is part of a loop",
    minimap: "Minimap",
    statuses: { running: "Running", done: "Done", waiting: "Waiting", failed: "Failed" },
    kinds: {
      trigger: "Trigger",
      agent: "Agent",
      tool: "Tool",
      logic: "Logic",
      action: "Action",
    },
  },
  agentWork: {
    columns: {
      idle: "Queued",
      working: "Working",
      waiting: "Needs you",
      done: "Done",
      failed: "Failed",
      cancelled: "Cancelled",
    } as Record<AgentStatus, string>,
    unassigned: "Unassigned",
    now: "Now",
    empty: "Nothing here",
    lead: "Lead",
    subAgents: (count: number) => `${count} ${count === 1 ? "sub-agent" : "sub-agents"}`,
    progress: (done: number, total: number) => `${done} of ${total} done`,
    queued: (count: number) => `${count} queued`,
    idleLine: "Nothing in hand",
    dependsOn: (title: string) => `Waits for ${title}`,
    expand: "Expand",
    collapse: "Collapse",
    focusAgent: (name: string) => `Show only ${name}`,
  },
  itemNav: {
    previous: "Previous",
    next: "Next",
    position: (position: number, count: number) => `${position} of ${count}`,
  },
  messageBranch: {
    group: "Versions",
    previous: "Previous version",
    next: "Next version",
    position: (position: number, count: number) => `Version ${position} of ${count}`,
  },
  notificationInbox: {
    list: "Notifications",
    detail: "Notification",
    close: "Close notification",
    previous: "Previous notification",
    next: "Next notification",
    position: (index: number, total: number) => `${index} of ${total}`,
  },
  mapCard: {
    expand: "Open full screen",
    collapse: "Back to chat",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    showAll: "Show all",
    previous: "Previous places",
    next: "Next places",
    controls: "Map controls",
  },
  peek: {
    back: "Back",
    close: "Close",
    view: "Change view",
    sidebar: "Sidebar",
    floating: "Floating",
    fullscreen: "Full screen",
    openIn: {
      sidebar: "Open in side panel",
      floating: "Open floating",
      fullscreen: "Open full screen",
    },
  },
  appShell: {
    back: "Back",
    nothingSelected: "Nothing selected",
    nothingSelectedHint: "Pick an item from the list to see it here.",
    togglePanel: "Toggle panel",
  },
}

export type Labels = typeof defaultLabels

const LabelsContext = React.createContext<Labels>(defaultLabels)
LabelsContext.displayName = "LabelsContext"

export function LabelsProvider({
  labels,
  children,
}: {
  labels: Partial<Labels>
  children: React.ReactNode
}) {
  const parent = React.useContext(LabelsContext)
  const merged = React.useMemo(() => ({ ...parent, ...labels }), [parent, labels])
  return <LabelsContext.Provider value={merged}>{children}</LabelsContext.Provider>
}

export function useLabels(): Labels {
  return React.useContext(LabelsContext)
}

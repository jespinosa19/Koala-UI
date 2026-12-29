---
name: koala-ui
description: Build React UI with Koala UI, the owned-source design system on Tailwind CSS v4, Radix UI and tailwind-variants. Use when writing, editing or reviewing components, pages, forms, dashboards or marketing sections in a project that uses Koala UI (a koala.json at the root, components under components/ui), when installing or updating Koala components with the koalaui CLI, when migrating an existing or legacy project with its own components, CSS or UI kit entirely to Koala, or whenever the user asks for Koala by name.
---

# Koala UI

Koala UI is a React design system that its CLI copies into the project as source. The code in
`components/ui/<name>/` belongs to the project: read it, compose it, and change it when the task
needs it. There is no `koala-ui` package to import from.

## Before you write UI

1. Check what is installed: `koala.json` at the project root and the folders in `components/ui/`.
2. Read the reference of every component you are about to use, `references/<name>.md` in this
   skill (the index is at the end). It is that component's docs page: parts, variants, sizes,
   examples, FAQ, and its exact exports. A Pro component has one too when a license was active
   on the machine as the skill was installed; without it, read its source in `components/ui/<name>/`.
3. Missing a component? Install it instead of writing a look-alike: `npx koalaui-cli@latest add <name>`.
   A Pro one needs a license (see Free and Pro).
4. Compose Koala parts. Plain Tailwind is for the layout between components (flex, grid, gap,
   padding), not for rebuilding what a component already does.

## Install and update

```bash
npx koalaui-cli@latest init                  # once per project: tokens, lib helpers, theme provider, base deps
npx koalaui-cli@latest add button dialog     # one or more items, their dependencies pulled along
npx koalaui-cli@latest list                  # everything available, free and Pro
npx koalaui-cli@latest diff [item]           # what changed upstream since the install
npx koalaui-cli@latest update [item]         # replace untouched files; files the project edited are kept
npx koalaui-cli@latest skill                 # refresh this skill
```

- `init` writes the tokens to `koala.css`, imports them from the stylesheet that imports Tailwind,
  and adds `lib/utils.ts` (`cn`), `lib/tv.ts` (the `tv` wrapper),
  `components/theme-provider.tsx` and `components/scrollbar-provider.tsx`. It tells Next.js and Vite apart:
  - **Next.js:** tokens in `app/koala.css`, imported from `app/globals.css`. The root layout loads
    Inter as `--font-sans` with `next/font` and its `opsz` axis, and wraps the `<body>` content in
    `ThemeProvider` > `ScrollbarProvider`.
  - **Vite:** everything under `src/`, tokens in `src/styles/koala.css`, imported from
    `src/index.css`, where `init` also wires the face from `@fontsource-variable`. `src/main.tsx`
    wraps `<App />` in `ThemeProvider` > `ScrollbarProvider`.
- A single-theme app pins it: `<ThemeProvider forcedTheme="dark">`.
- Scrollbars: `data-scrollbar` on `<html>` picks the bar for every scroller (`native`, `mac`,
  `windows`, `hidden`; no attribute = the browser's own). Set it in the markup, not in an effect.
  `ScrollbarProvider` must be mounted for `mac` (it shows the bar while scrolling) and for
  `data-scroll-lock="free"`; `useScrollbar()` switches the style at runtime.
- Coming from shadcn/ui: migrating is remove, then add, never replace. Delete each shadcn file and
  every call-site override aimed at its look, then `add` Koala's: what the project customised in
  shadcn is lost unless it fits Koala's tokens, and nothing brings it back with `className`. `init`
  replaces its stock `lib/utils.ts`, and `add` refuses while a flat `components/ui/<name>.tsx`
  would shadow Koala's folder. Follow [references/shadcn.md](references/shadcn.md).
- The shell is Layout and it is strict: only its parts and props, never `className` on a Layout part.
  If a shell needs one, a prop is missing. See the Rules in
  [references/layout.md](references/layout.md) when the project has a license, or
  `https://www.koalaui.com/docs/components/layout.md`.
- Everything imports through the `@/*` path alias: `import { Button } from "@/components/ui/button"`.
- `koala.json` records each installed item and a fingerprint of each file; it belongs in git.
  `update` leaves a file the project edited alone unless `--force` is passed. Ask before forcing:
  it discards those edits.

## Migrating an existing project

When the user asks to move a project with its own components, CSS or UI kit to Koala, however old,
read [references/migrate.md](references/migrate.md) and follow it from the top. The goal is the
whole interface on Koala and nothing of the old one left, so the job ends when its Step 7 passes.

- The owner may not be technical. Decide the technical questions yourself and bring them only
  product and money decisions, in plain language, one at a time.
- Write the plan to `koala-migration.md` at the project root and stop there until the user approves
  it. If that file already exists, read it and resume from the first unticked surface.
- Work and commit on a `koala-migration` branch, one surface per commit, with the project's checks
  and smoke tests after each. Merging and deploying belong to the owner.
- Delete old interface code, its styles and its overrides as you replace it. Never delete data,
  uploads, database migrations, environment files, or backend and business logic.
- Improve the structure, not just the paint: propose one shell, navigation grouped by task and
  shared screen layouts, with reasons and a before and after, and build what the owner approves.
  Nothing structural changes without that approval, and every feature stays reachable.
- Handlers, validation, data fetching and analytics stay exactly as they were. A changed URL
  redirects from the old one.
- Never skip or weaken a check to move on. If something fails or cannot be moved, say so.
- When the user wants to keep the look they already have (their colors, corners, type and depth)
  on Koala's components, follow [references/keep-look.md](references/keep-look.md) instead: it reads
  the look into a theme of their own, lists what stays Koala's, then runs the same swap and cleanup.
  The look lives in that theme only, never in overrides.
- A project coming from shadcn/ui follows [references/shadcn.md](references/shadcn.md): remove each
  shadcn file and its overrides, add Koala's, accept what is lost, and end with nothing of shadcn
  left. One coming from AI Elements reads
  `https://www.koalaui.com/docs/migrating-from-ai-elements.md`.

## Free and Pro

The foundation components (the ones indexed under Components below), the lib helpers and the
tokens are free. The other components, listed under Pro components, and every section, page
example and template are Koala UI Pro. With a license activated on the machine
(`npx koalaui-cli@latest login <key>`), `add` installs a Pro item like a free one; without it, `add`
prints a paywall and exits with an error. Then tell the user the item is Pro and needs a license.
Do not rebuild a Pro component or section from its docs or preview: use it once it is installed,
or compose the free components instead. A Pro component already in `components/ui/` belongs to the
project like any other; read its source there.

## House rules

- **Named exports, composed parts.** A multi-part component is a set of named exports used
  together: `<Card><CardHeader><CardTitle>`. Never dot-notation (`Card.Header`): namespaced
  statics do not survive the React Server Components boundary.
- **Parts are droppable.** Leave out the part you do not need instead of looking for a `showX`
  prop. Boolean props are for appearance or state (`divided`, `loading`), never for whether a
  part exists.
- **`tv`, never `cva`.** Variant recipes use `tv` from `@/lib/tv` (tailwind-variants with Koala's
  merge config), with `slots` for multi-part components. Merge classes with `cn` from `@/lib/utils`.
- **`className` on everything**, merged last, so a one-off override needs no new prop. Every part
  carries a `data-slot` attribute (`card-header`); style a child from its parent with
  `[&_[data-slot=card-title]]:text-lg` rather than by element order.
- **Tokens only.** No hex, `rgb()`, `oklch()`, `cubic-bezier()` or millisecond literals inside a
  component: use the color roles, the radius and shadow scales and the motion utilities below.
- **Radix first, then Koala behaviors.** Focus, keyboard and ARIA come from Radix primitives
  (`radix-ui`). Do not hand-roll a dialog, menu, popover or tabs. Where Radix has no primitive
  (an input that drives a list, a group with one tab stop, a value the parent may own), use the
  hooks in [references/behaviors.md](references/behaviors.md): `useActiveDescendant`,
  `useRovingFocus`, `useControllableState`. Never write arrow-key or `aria-activedescendant`
  logic inside a component.
- **React 19.** `ref` is a regular prop; there is no `forwardRef`.
- **Buttons.** `variant="primary"` carries the brand and is the one action a screen leads with.
  The others are `neutral`, `secondary`, `outline`, `ghost`, `destructive`, `destructiveGhost`
  and `link`. Sizes: `sm` 32px, `md` 36px (the default), `lg` 40px, and `xl` 44px for marketing
  calls to action. Buttons are text-first: add an icon only when it clarifies the action.
- **Back links are buttons.** "All products", "Back to blog", "Settings" above a detail page is
  a ghost `Button` (`variant="ghost" size="sm" asChild` around the `Link`) with a leading
  `ArrowLeft` from `@/lib/icons` as a child, plus a negative start margin so the label lines up
  with the content edge (`-ms-2.5`, the padding of `sm` with an icon). Never plain text with a
  typed `←`, `&larr;` or `<` in front: that has no hit area, no hover fill and no focus ring. A
  real trail of two or more levels is [Breadcrumb](references/breadcrumb.md).
- **Row actions: one inline, then dots.** A table or list row shows at most one inline action
  (the one used most, usually View or Open) and puts everything else in a `DotsThreeVertical`
  dropdown. Never Edit + View + dots side by side.
- **Column hierarchy.** Every table names its principal column, the text that says what the row
  is (subject, reason, name), and gives it the width: `meta.width: "grow"` on a DataTable column,
  `width="grow"` on a Table head and its cells. Progress bars and sparklines get a short fixed
  width (`"sm"`), badges, dates and actions `"fit"`. Order columns by importance and drop the
  least important first on narrow tables with `hideBelow` (`"sm" | "md" | "lg"`, measured on the
  table). Never let a bar take the room the principal text needs.
- **Icons** come from `@/lib/icons` (Phosphor bold while Koala Icons is paused), safe in Server and Client Components alike; one
  weight, bold by default, and `weight="fill"` is for selected and status glyphs only.
- **Interactive elements** get `cursor-pointer`, a visible `focus-visible` state, and a hit area
  of at least 40px: use `hitX`, `hitBox` or `hitY` from `@/lib/hit-area`.
- **Numbers that change** (counters, prices, timers) get `tabular-nums`.
- **Transitions name their properties** (`transition-colors`, `transition-[opacity,translate]`),
  never `transition-all`. In Tailwind v4 `scale-*` and `translate-*` are their own properties, so
  a `transition-transform` or an explicit `scale` in the list is what animates them.

## Tokens and themes

Colors are semantic roles backed by CSS variables, so one class is right in every theme.

| Role | Utilities |
| --- | --- |
| Page and surfaces | `bg-background`, `bg-canvas`, `bg-card`, `bg-popover`, `bg-muted`, `bg-secondary`, `bg-accent` |
| Text | `text-foreground`, `text-body` (reading copy), `text-muted-foreground` (meta), `text-link` |
| Brand | `bg-brand`, `text-brand`, `border-brand`, and the `brand-ring` utility for a focus halo |
| Actions | `bg-primary`, `text-primary-foreground`, `bg-destructive` |
| Status | `success`, `warning`, `info`, `destructive`; a soft tint is `bg-success/10 text-success-strong` |
| Lines and focus | `border-border`, `border-input`, `ring-ring` |
| Categories | `purple`, `pink`, `teal`, `orange` |

- **Themes:** `light`, `dark`, `moonlight`, a class on `<html>` set by next-themes
  (`useTheme().setTheme("moonlight")`). A band that must stay dark on a light page takes the class
  itself: `<section className="dark">`. Never style with `dark:` hex values; the roles already flip.
- **Accents:** eight presets, set with `data-accent` on `<html>`: `orange` (the default), `red`,
  `amber`, `green`, `teal`, `blue`, `violet`, `pink`. Everything brand-colored follows `--brand`.
- **Radius:** one knob, `--radius` (16px). `rounded-sm` 8, `rounded-md` 12, `rounded-lg` 16,
  `rounded-xl` 20, `rounded-2xl` 24px, and `rounded-pill` for pills. Nested surfaces are
  concentric: outer radius = inner radius + padding.
- **Shadows:** `shadow-xs` to `shadow-xl`, tuned per theme. In-flow containers paint no fill of
  their own; elevation (a popover, a raised card) is what earns a surface.
- **Motion:** `ease-out`, `ease-in-out`, `ease-drawer`, `ease-spring`, `ease-sine` and
  `duration-fast` (160ms), `duration-base` (300ms), `duration-slow` (450ms). From JavaScript,
  import `easing` and `duration` from `@/lib/motion`. A surface that changes size with what it
  shows keeps one box and morphs it with `useMorphBox` from `@/lib/morph` (one radius, contents
  crossfading inside), never a swap to a second box.
- **Eyebrow:** the small caps label above a group or section is one class, `eyebrow` (12px,
  medium, `tracking-wider`, uppercase, muted ink), or `eyebrow-mono` for the monospace voice. Never
  hand-roll `text-[11px] uppercase tracking-wide text-muted-foreground`; tune one trait on top
  instead (`eyebrow font-semibold`, `eyebrow text-brand`).
- **Density:** `compact` or `comfortable`, set once for a subtree with `DensityProvider` from
  `@/lib/density` (app shells are compact, marketing pages comfortable). Density tunes spacing;
  control height is the separate `size` prop (`sm` 32, `md` 36, `lg` 40px). A container such as
  `Form` sets the default size of the controls inside it.

## Finding the docs

- This skill: `references/<name>.md` for each free component, generated from its docs page, and
  for each Pro component when the skill was installed with a license. Otherwise a Pro component's
  docs page (API and usage, without the examples) is at its URL plus `.md`.
- Any docs page as markdown: its URL plus `.md`, for example
  `https://www.koalaui.com/docs/components/button.md` or
  `https://www.koalaui.com/docs/foundations/colors.md`.
- The index of every page, with the install commands and conventions:
  `https://www.koalaui.com/llms.txt`. Every docs page in one file:
  `https://www.koalaui.com/llms-full.txt`.

## Components

<!-- components:start -->
- [Accordion](references/accordion.md): A stack of disclosure rows built on Radix Accordion: keyboard nav, ARIA, and single or multiple expansion. The variant axis spans a flush minimal list, contained cards, a pill list that hugs its own text, and a board grid.
- [Alert](references/alert.md): An inline status banner for page-level messages, validation summaries, and contextual feedback. Five semantic variants, optional icon, actions, and a dismiss button.
- [Animated Label](references/animated-label.md): Text that rolls when it changes state: the outgoing label lifts out while the incoming one rises from below, and the box eases between the two widths. The prose sibling of Animated Number: Next to Done, Weak to Strong.
- [Avatar](references/avatar.md): Represents a user with an image, initials fallback, and optional presence status. Multi-part over Radix Avatar; size and shape flow to every part through Context.
- [Avatar Group](references/avatar-group.md): An overlapping stack of avatars with built-in overflow. Cap how many show and the rest fold into a +N chip. The group owns the overlap, the ring separation and the hover, where the face under the pointer comes in front of the one it overlaps; the children stay plain Avatars.
- [Badge](references/badge.md): A compact label for status, counts, and categories. Single-element like Button; status variants are soft tints derived from semantic tokens, so they re-theme everywhere.
- [Breadcrumb](references/breadcrumb.md): Shows the user's location within a site hierarchy. A multi-part navigation landmark built from semantic HTML with no shared state between parts.
- [Button](references/button.md): Triggers an action or event. The reference single-element component: one tv recipe, Radix Slot for asChild, semantic tokens only.
- [Button Group](references/button-group.md): A set of related buttons arranged as a visual unit. Supports attached (fused pill) and detached (spaced) layouts, with shared variant and size propagated via context.
- [Card](references/card.md): A surface that groups related content. The reference multi-part component: one tv recipe with slots, shared variants flowing to every part through React Context.
- [Checkbox](references/checkbox.md): A control for a binary or tri-state choice, built on Radix Checkbox. Supports the indeterminate state a “select all” needs. It's the same control the DataTable uses for row selection.
- [Code Snippet](references/code-snippet.md): A quiet code block: one soft well, the file name resting in its corner and turning into Copy on hover, line numbers and near-monochrome highlighting. A small, dependency-free tokenizer covers TS/TSX, JSON, shell and CSS; plug in Shiki for every other language, in your theme's colors.
- [Collapsible](references/collapsible.md): One region that opens under its trigger: show more, advanced settings, the log behind an error. No chrome of its own, a height tween on the system's motion tokens, and a mark that turns rather than swaps.
- [Combobox](references/combobox.md): A text field that filters a list as you type. The field is Koala's Input and the list is Select's panel, so it sits beside both without a seam. Autocomplete is the free-text sibling.
- [Context Menu](references/context-menu.md): The actions menu that opens where you right-click. Built on Radix ContextMenu for keyboard navigation and a11y; it shares its surface and rows with Dropdown Menu, but anchors to the cursor.
- [Dialog](references/dialog.md): A modal window over the page. Built on Radix Dialog for focus trap, scroll lock, and a11y; styled with one tv slots recipe and animated with interruptible enter/exit.
- [Divider](references/divider.md): A thin rule that separates content, optionally with a centered label. Smart by default: it collapses when it would be orphaned, so a dynamic list never leaves a rule at the edge or over an empty state.
- [Drawer](references/drawer.md): A panel that slides in from any edge of the screen. Built on Radix Dialog for focus trap, scroll lock and a11y; side panels float inset from the edges, with a bottom-sheet grab handle, and swipe-to-dismiss.
- [Dropdown Menu](references/dropdown-menu.md): A contextual menu that opens on trigger. Built on Radix DropdownMenu for keyboard navigation, focus management, and a11y; animated with interruptible enter/exit transitions.
- [Field](references/field.md): The wrapper that turns any control into a labelled form field. Field generates the id, htmlFor and aria-describedby wiring for you and cascades error and disabled state to the control inside.
- [Highlight Match](references/highlight-match.md): Marks what was typed inside a search result, so the eye lands on why each row matched. The search lists use it on their own; reach for it directly in custom rows and find-in-text.
- [Hover Card](references/hover-card.md): A preview that opens while the pointer rests on a link: the profile behind a mention, the page behind a link, the commit behind a hash. Popover's surface, grown out of the link it previews.
- [Input](references/input.md): A compound text field with a label, optional hint, prefix icons, suffix icons, prefix labels, and interactive suffix buttons. Built with slots and Context - each part is a named export.
- [Input Group](references/input-group.md): Joins several controls, a field, a Select, a static affix, a small icon-only action, into one seamless segmented shell. The group owns the border and focus ring; each segment goes chromeless and melts in.
- [Kbd](references/kbd.md): A keyboard key indicator for documenting shortcuts. Renders a native <kbd>; the default variant is a flat gray chip (no border, no shadow) that re-themes everywhere. Compose combos by placing several side by side.
- [Label](references/label.md): The one label and helper-text recipe behind every form control in Koala. Input, Field and OTP Input all compose Label and Hint, and inside a Field they auto-wire their own ids, htmlFor and aria.
- [Link](references/link.md): The text link, in both house treatments. default and muted are the standalone UI link for chrome, shifting tone on hover; prose is the hyperlink embedded in running copy, underlined at rest.
- [Menubar](references/menubar.md): The File, Edit, View row of a desktop-style app. One tab stop, arrow keys across the menus, and once one is open the next opens on hover. The menus are Dropdown Menu's panels, so both read as one object.
- [Native Select](references/native-select.md): The browser's own select, dressed as Koala's Select trigger. The list that opens is the operating system's: the wheel on iOS, the sheet on Android. Closed, it is indistinguishable from a Select of the same size.
- [Number Field](references/number-field.md): A numeric input with steppers, a scrub-to-change label, keyboard stepping and Intl formatting. It is an Input underneath, so it sizes, focuses and joins an InputGroup like any other field.
- [Pager](references/pager.md): The previous and next links at the foot of a docs page or blog post. Two outline cards that walk the reader through your content in order, with an arrow that leans the way it goes.
- [Pagination](references/pagination.md): A toolbar for navigating a paged dataset: current page and total, prev/next, a go-to-page field and a rows-per-page select. Each addon is toggled by a show* boolean, from a bare bar to a full footer.
- [Popover](references/popover.md): A general-purpose floating surface over Radix Popover: focus management, dismiss and collision-aware positioning. Hosts forms, pickers and info cards, with an exposed --surface so nested controls blend in.
- [Progress](references/progress.md): A bar that reports how far along something is. Built on Radix Progress, so the value is announced to assistive tech for free. The label and readout are droppable parts, a chrome variant strips the track, and a duration makes it a self-running countdown.
- [Prose](references/prose.md): The reading type. Wrap a document, CMS rich text, rendered Markdown or plain JSX, and its bare headings, lists, quotes, code and tables are typeset on Koala's tokens, with one size prop.
- [Radio Group](references/radio-group.md): A set of mutually exclusive options where exactly one can be selected, built on Radix RadioGroup. Sizes line up pixel-for-pixel with Checkbox, so radios and checkboxes sit flush in the same form.
- [Scroll Area](references/scroll-area.md): A scrolling region with Koala's own scrollbar: an ink pill that overlays the content, shows while you are over it, fades rather than blinks, and looks the same on every OS and theme. The scrolling itself stays native.
- [Select](references/select.md): A dropdown for picking one value from a list. Built on Radix Select for keyboard navigation, type-ahead and a11y, with interruptible enter and exit. Its sibling SelectSearch adds a search field.
- [Sheet](references/sheet.md): A panel that stays open over a full-bleed canvas like a map: a floating card on a wide container, a bottom sheet with three detents on a narrow one. Unlike Drawer, it never blocks the page.
- [Skeleton](references/skeleton.md): A loading placeholder that mirrors the shape of the content it stands in for. Single-element like Badge; the fill is a semantic token, so it re-themes everywhere, and the optional shimmer rides the shared motion tokens.
- [Slider](references/slider.md): Pick a value or a range by dragging along a track. Built on Radix Slider: thumbs auto-render from the value array, with an optional live bubble and full keyboard support. SliderInput pairs a rail with a number.
- [Spinner](references/spinner.md): The one loading glyph in the system. It takes its size from whatever holds it and its color from the text around it, and it is announced once, never twice.
- [Stepper](references/stepper.md): A progress indicator for sequential flows: onboarding, checkout and multi-step dialogs. Each step derives its state from a single active value, and each bar fills as you advance.
- [Steps](references/steps.md): A numbered procedure for guides and docs. Each step pairs a title with any content you need, from a paragraph to a code block, a callout or an image, threaded on one quiet rail.
- [Switch](references/switch.md): A toggle for an instant, self-applying boolean, built on Radix Switch. Use it for settings that take effect immediately (notifications, airplane mode); reach for a Checkbox when the choice is submitted with a form.
- [Tabs](references/tabs.md): Switch between related panels. Built on Radix Tabs for behavior and a11y, styled with one tv slots recipe. The active state is a single indicator measured in JS and slid with transform.
- [Textarea](references/textarea.md): A multi-line text field built from slots and Context: pairs with a label and hint, grows to fit its content, and carries an optional character counter in its footer. Each part is a named export.
- [Toast](references/toast.md): Transient status messages at the bottom of the screen. Toasts stack with a compressed fan when several are queued, hover to expand, follow a promise from loading to its result, and update in place.
- [Toggle](references/toggle.md): One control that stays pressed: bookmark, pin, mute, unread only. The single-item sibling of Toggle Group, sharing its paint and its heights, with a pressed glyph that fills in instead of blinking.
- [Toggle Group](references/toggle-group.md): A set of pressable buttons that hold a selection, built on Radix ToggleGroup. Use single for a one-of-N choice or multiple for independent toggles. A chosen item carries the ink outline.
- [Toggletip](references/toggletip.md): Extra information behind an info button that works on every input. A pointer that can hover gets it as a tooltip; a click or a tap pins it open; Escape or a tap outside closes it.
- [Tooltip](references/tooltip.md): A small hint shown on hover or focus. Koala owns all of it: the positioning, hover intent, a11y and the bubble, styled with our tokens, with no dependency.
<!-- components:end -->

## Pro components

These come with Koala UI Pro. With a license, `add` installs them like any other, and
`npx koalaui-cli@latest skill` writes a reference for each into `references/`; without one, tell
the user the component is Pro instead of rebuilding it.

<!-- pro:start -->
- Activity Feed (`activity-feed`)
- Agent Avatar (`agent-avatar`)
- Agent Cost (`agent-cost`)
- Agent Cursors (`agent-cursors`)
- Agent Mascot (`agent-mascot`)
- Agent Monitor (`agent-monitor`)
- Agent Panel (`agent-panel`)
- Agent Status (`agent-status`)
- Agent Task Board (`agent-task-board`)
- Agent Timeline (`agent-timeline`)
- Agent Tree (`agent-tree`)
- Agent Work (`agent-work`)
- AI Panel (`ai-panel`)
- Animated Number (`animated-number`)
- Announcement (`announcement`)
- App Shell (`app-shell`)
- Approval (`approval`)
- Artifact (`artifact`)
- Attachments (`attachments`)
- Auth Form (`auth-form`)
- Badge Group (`badge-group`)
- Banner (`banner`)
- Bento (`bento`)
- Call Controls (`call-controls`)
- Call Incoming (`call-incoming`)
- Call Invite (`call-invite`)
- Call Lobby (`call-lobby`)
- Call Participants (`call-participants`)
- Call Stage (`call-stage`)
- Carousel (`carousel`)
- Changes (`changes`)
- Channel Chat (`channel-chat`)
- Chart (`chart`)
- Chat (`chat`)
- Chat Permission (`chat-permission`)
- Checklist (`checklist`)
- Checkpoint (`checkpoint`)
- Chip (`chip`)
- Chip Group (`chip-group`)
- Citation (`citation`)
- Color Picker (`color-picker`)
- Command (`command`)
- Compare Slider (`compare-slider`)
- Contact Form (`contact-form`)
- Context Meter (`context-meter`)
- Cookie Consent (`cookie-consent`)
- Data Grid (`data-grid`)
- Data Table (`data-table`)
- Date Picker (`date-picker`)
- Description List (`description-list`)
- Dock (`dock`)
- Document Card (`document-card`)
- Document Chain (`document-chain`)
- Document Editor (`document-editor`)
- Document Fields (`document-fields`)
- Document Match (`document-match`)
- Dot (`dot`)
- Dot Matrix (`dot-matrix`)
- Editable Text (`editable-text`)
- Email Draft (`email-draft`)
- Emoji Picker (`emoji-picker`)
- Empty State (`empty-state`)
- Event Calendar (`event-calendar`)
- Event Card (`event-card`)
- Expandable Search (`expandable-search`)
- Faqs (`faqs`)
- Feedback Form (`feedback-form`)
- File Card (`file-card`)
- File Icon (`file-icon`)
- File Preview (`file-preview`)
- File Upload (`file-upload`)
- Flag (`flag`)
- Flight Card (`flight-card`)
- Floating Window (`floating-window`)
- Footer (`footer`)
- Form (`form`)
- Gallery (`gallery`)
- Generation (`generation`)
- Generative UI (`generative-ui`)
- Globe (`globe`)
- Heatmap (`heatmap`)
- Hero (`hero`)
- Histogram Slider (`histogram-slider`)
- Hold Button (`hold-button`)
- Icon Tile (`icon-tile`)
- Ink Tray (`ink-tray`)
- Island (`island`)
- Item Nav (`item-nav`)
- Job Card (`job-card`)
- Kanban (`kanban`)
- Keypad (`keypad`)
- Layout (`layout`)
- Lightbox (`lightbox`)
- List (`list`)
- Load More (`load-more`)
- Map (`map`)
- Map Card (`map-card`)
- Markdown (`markdown`)
- Mention (`mention`)
- Menu Grid (`menu-grid`)
- Meter (`meter`)
- Milestone List (`milestone-list`)
- Model Cost (`model-cost`)
- Model Selector (`model-selector`)
- Modifier Picker (`modifier-picker`)
- Morph Icon (`morph-icon`)
- Multi Select (`multi-select`)
- Navbar (`navbar`)
- Navigation Menu (`navigation-menu`)
- Newsletter Form (`newsletter-form`)
- Notebook Page (`notebook-page`)
- Notification Inbox (`notification-inbox`)
- On Screen Keyboard (`on-screen-keyboard`)
- Order Summary (`order-summary`)
- Order Tracker (`order-tracker`)
- OTP Input (`otp-input`)
- Paper (`paper`)
- Password Strength (`password-strength`)
- Payment Form (`payment-form`)
- Peek (`peek`)
- Place Card (`place-card`)
- Placeholder Logos (`placeholder-logos`)
- Plan (`plan`)
- Pricing (`pricing`)
- Pricing Comparison (`pricing-comparison`)
- Product Card (`product-card`)
- Product Carousel (`product-carousel`)
- Promo Card (`promo-card`)
- Prompt Input (`prompt-input`)
- Property Panel (`property-panel`)
- Push To Talk (`push-to-talk`)
- Qr Code (`qr-code`)
- Question (`question`)
- Ranking (`ranking`)
- Rating (`rating`)
- Reactions (`reactions`)
- Receipt Card (`receipt-card`)
- Research (`research`)
- Resizable (`resizable`)
- Rich Text Editor (`rich-text-editor`)
- Rule Builder (`rule-builder`)
- Rule Cascade (`rule-cascade`)
- Save Bar (`save-bar`)
- Section (`section`)
- Section Header (`section-header`)
- Settings Form (`settings-form`)
- Sidebar (`sidebar`)
- Signature (`signature`)
- Signature Pad (`signature-pad`)
- Slide (`slide`)
- Slides (`slides`)
- Smooth Anchors (`smooth-anchors`)
- Sound Library (`sound-library`)
- Split View (`split-view`)
- Stat (`stat`)
- Status Bar (`status-bar`)
- Suggestions (`suggestions`)
- Survey (`survey`)
- Swatch Grid (`swatch-grid`)
- Tab Strip (`tab-strip`)
- Table (`table`)
- Table of Contents (`table-of-contents`)
- Tablet Frame (`tablet-frame`)
- Tags Input (`tags-input`)
- Team Member (`team-member`)
- Terminal (`terminal`)
- Testimonials (`testimonials`)
- Tool (`tool`)
- Toolbar (`toolbar`)
- Tree (`tree`)
- Video Player (`video-player`)
- Voice Roster (`voice-roster`)
- Waitlist Form (`waitlist-form`)
- Weather Card (`weather-card`)
- Whats New (`whats-new`)
- Widget (`widget`)
- Workflow Canvas (`workflow-canvas`)
<!-- pro:end -->

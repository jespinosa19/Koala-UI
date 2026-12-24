<p align="center">
  <a href="https://www.koalaui.com">
    <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/banner-dark.png">
    <img alt="Koala UI: a design system built for AI-powered products. React components on Tailwind CSS and Radix, with sections, pages and templates in step with Figma." src="./.github/assets/banner-light.png" width="100%">
    </picture>
  </a>
</p>

<p align="center">
  <a href="./LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-111111?style=flat-square"></a>
  <a href="https://www.npmjs.com/package/koalaui-cli"><img alt="koalaui-cli on npm" src="https://img.shields.io/npm/v/koalaui-cli?style=flat-square&color=111111&label=koalaui-cli"></a>
  <img alt="React 19" src="https://img.shields.io/badge/React-19-111111?style=flat-square">
  <img alt="Tailwind CSS v4" src="https://img.shields.io/badge/Tailwind%20CSS-v4-111111?style=flat-square">
  <img alt="52 free components" src="https://img.shields.io/badge/free%20components-52-f84416?style=flat-square">
</p>

<p align="center">
  <a href="https://www.koalaui.com"><b>Website</b></a>
  &nbsp;·&nbsp;
  <a href="https://www.koalaui.com/docs"><b>Docs</b></a>
  &nbsp;·&nbsp;
  <a href="https://www.koalaui.com/docs/components"><b>Components</b></a>
  &nbsp;·&nbsp;
  <a href="#install"><b>Install</b></a>
  &nbsp;·&nbsp;
  <a href="https://www.koalaui.com/changelog"><b>Changelog</b></a>
  &nbsp;·&nbsp;
  <a href="https://www.koalaui.com/pro"><b>Pro</b></a>
</p>

**Koala UI is a design system built for AI-powered products.** React components on Tailwind CSS v4,
Radix UI and `tailwind-variants`, with three themes and accent presets, and sections, pages and
templates in step with Figma. The CLI copies the source into your project, so the code is yours to
read and change, and Koala UI never becomes a runtime dependency.

This repository is the **free tier**: 52 foundation components, the lib helpers and the
design tokens, all MIT.

**Contents:** [Why Koala UI](#why-koala-ui) · [Install](#install) · [Use it with coding agents](#use-it-with-coding-agents) · [Usage](#usage) · [Components](#components) · [Free and Pro](#free-and-pro) · [Contributing](#contributing) · [License](#license)

## Why Koala UI

- **Source you own.** `add` writes the component into `components/ui/`. Edit it like your own code; there is no package to fork.
- **Accessible underneath.** Focus, keyboard and ARIA come from Radix UI primitives, so menus, dialogs and selects behave the way people expect.
- **Three themes from one set of tokens.** Light, dark and moonlight, plus accent presets and one radius knob. Semantic color roles mean a component never hard-codes a color.
- **Sized for the surface.** Controls take their size from where they sit: compact in app screens, a step up on marketing pages, touch sized on a till or a kiosk, from the same components.
- **Updates that respect your edits.** `diff` shows what changed upstream and what you touched; `update` replaces untouched files and keeps yours.
- **Ready for coding agents.** An agent skill with one reference per component, every docs page as markdown, and an `llms.txt` index. [See below](#use-it-with-coding-agents).

## Install

Requires **React 19** and **Tailwind CSS v4**, in Next.js or Vite.

```bash
npx koalaui-cli@latest init                      # tokens, helpers, theme provider, base deps
npx koalaui-cli@latest add button dialog select  # components, their dependencies pulled along
npx koalaui-cli@latest list                      # everything you can add
```

`init` detects Next.js or Vite, finds the stylesheet that imports Tailwind and wires the tokens
into it. Later, `npx koalaui-cli@latest diff` and `update` keep you current. The full guide,
including the move from another component setup, is at
[koalaui.com/docs/installation](https://www.koalaui.com/docs/installation).

## Use it with coding agents

```bash
npx koalaui-cli@latest skill   # the house rules plus one reference per component, in .claude/skills/koala-ui
```

- **Claude Code** loads project skills from `.claude/skills/`: start a new session and it builds with Koala UI's components and rules.
- **Cursor, Codex, Copilot and other agents:** add one line to their rules file: `Before writing UI, read .claude/skills/koala-ui/SKILL.md and follow it.`
- **Docs as markdown:** every docs page is served at its URL plus `.md`, indexed by [llms.txt](https://www.koalaui.com/llms.txt).
- **Pro license:** run `skill` after `login` and the Pro components' references come with it.

> Try: *Build a settings page with a sidebar, tabs and a form, using Koala UI.*

Run `skill` again after updating Koala UI to refresh it. The skill's source is [skills/koala-ui](./skills/koala-ui), generated from the docs.

## Usage

```tsx
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function AccountMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">My account</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>Profile</DropdownMenuItem>
        <DropdownMenuItem>Settings</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">Log out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
```

Every part is a named export, so it works across the React Server Components boundary, and every
part takes `className`, merged last.

## Components

The 52 free components. Each links to its docs page: live examples, every variant and the API.

<table>
<tr><td width="25%"><a href="https://www.koalaui.com/docs/components/accordion">Accordion</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/alert">Alert</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/animated-label">Animated Label</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/avatar">Avatar</a></td></tr>
<tr><td width="25%"><a href="https://www.koalaui.com/docs/components/avatar-group">Avatar Group</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/badge">Badge</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/breadcrumb">Breadcrumb</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/button">Button</a></td></tr>
<tr><td width="25%"><a href="https://www.koalaui.com/docs/components/button-group">Button Group</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/card">Card</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/checkbox">Checkbox</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/code-snippet">Code Snippet</a></td></tr>
<tr><td width="25%"><a href="https://www.koalaui.com/docs/components/collapsible">Collapsible</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/combobox">Combobox</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/context-menu">Context Menu</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/dialog">Dialog</a></td></tr>
<tr><td width="25%"><a href="https://www.koalaui.com/docs/components/divider">Divider</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/drawer">Drawer</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/dropdown-menu">Dropdown Menu</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/field">Field</a></td></tr>
<tr><td width="25%"><a href="https://www.koalaui.com/docs/components/highlight-match">Highlight Match</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/hover-card">Hover Card</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/input">Input</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/input-group">Input Group</a></td></tr>
<tr><td width="25%"><a href="https://www.koalaui.com/docs/components/kbd">Kbd</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/label">Label</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/link">Link</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/menubar">Menubar</a></td></tr>
<tr><td width="25%"><a href="https://www.koalaui.com/docs/components/native-select">Native Select</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/number-field">Number Field</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/pager">Pager</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/pagination">Pagination</a></td></tr>
<tr><td width="25%"><a href="https://www.koalaui.com/docs/components/popover">Popover</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/progress">Progress</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/prose">Prose</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/radio-group">Radio Group</a></td></tr>
<tr><td width="25%"><a href="https://www.koalaui.com/docs/components/scroll-area">Scroll Area</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/select">Select</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/sheet">Sheet</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/skeleton">Skeleton</a></td></tr>
<tr><td width="25%"><a href="https://www.koalaui.com/docs/components/slider">Slider</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/spinner">Spinner</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/stepper">Stepper</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/steps">Steps</a></td></tr>
<tr><td width="25%"><a href="https://www.koalaui.com/docs/components/switch">Switch</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/tabs">Tabs</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/textarea">Textarea</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/toast">Toast</a></td></tr>
<tr><td width="25%"><a href="https://www.koalaui.com/docs/components/toggle">Toggle</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/toggle-group">Toggle Group</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/toggletip">Toggletip</a></td><td width="25%"><a href="https://www.koalaui.com/docs/components/tooltip">Tooltip</a></td></tr>
</table>

## Free and Pro

| Tier | What | Install |
| --- | --- | --- |
| **Free** | the 52 foundation components, lib helpers, tokens | `npx koalaui-cli@latest add <name>`, no account |
| **Pro** | the other 176 components, every section, page examples, templates | a license, then `npx koalaui-cli@latest login <key>` |

Pro source lives in a private repository and reaches buyers through the licensing API, so a
license is the only thing that grants access. [See the plans](https://www.koalaui.com/pro).

## Contributing

Bug reports, ideas and pull requests are welcome. Read [CONTRIBUTING.md](./CONTRIBUTING.md) first:
it covers how this repository is published, the local setup and the rules every component follows.

## License

Everything in this repository is [MIT](./LICENSE): the free components, the helpers, the tokens
and the `koalaui` CLI. Use it, change it and ship it in anything, commercial or not.

Koala UI Pro is a commercial license and its source is not in this repository. See the
[License Agreement](https://www.koalaui.com/legal/license).

# koalaui-cli

The CLI for [Koala UI](https://www.koalaui.com). It copies component source into your React project (you own and edit the code; it is **not** a runtime dependency).

The package is `koalaui-cli`; the command it installs is `koalaui` (and `koalaui-cli`, which is the same thing). Run it with `npx koalaui-cli@latest …` (`@latest` makes npx fetch a new release instead of reusing the copy it cached last time), or install it and call `koalaui …`. The examples use the npx form, and so do the hints the CLI prints when it runs through a package runner.

## Two tiers

- **Free** - the 52 foundation components (button, input, dialog, select, tabs and the rest of the core set), lib helpers and tokens. Fetched from the public repo, **no auth, no account**.
- **PRO** 🔒 - the other 163 components (data table, charts, chat, calendar and more), every section, full page examples, templates. Requires a license key: [buy one](https://www.koalaui.com/pro), then `npx koalaui-cli@latest login <key>`. PRO items can depend on free ones - those still come from the public repo automatically. `list` marks every PRO item with a lock.

## Usage

```bash
# One-time: tokens, core lib helpers (cn, tv) and base dependencies
npx koalaui-cli@latest init

# Add free foundation components - no auth needed
npx koalaui-cli@latest add button card dialog

# See everything (free + pro)
npx koalaui-cli@latest list
```

`init` works out whether the project is Next.js, TanStack Start, React Router, Astro or plain Vite, and finds the stylesheet that imports Tailwind wherever it lives. It writes the tokens to `koala.css` and imports them from that stylesheet, and installs `lib/utils.ts`, `lib/tv.ts`, `components/theme-provider.tsx` and `components/scrollbar-provider.tsx`. It warns about anything in your stylesheet that would override the themes (its own `--background`, `--radius` or dark variant).

### Next.js

The tokens go to `app/koala.css`, imported from `app/globals.css` (a create-next-app starter stylesheet is replaced, since its colors fight the themes). Wire the fonts, the theme and the scrollbars in your root layout:

```tsx
import { Inter, DM_Sans } from "next/font/google"
import { ThemeProvider } from "@/components/theme-provider"
import { ScrollbarProvider } from "@/components/scrollbar-provider"

const sans = Inter({ subsets: ["latin"], variable: "--font-sans" })
const heading = DM_Sans({ subsets: ["latin"], variable: "--font-heading", axes: ["opsz"] })

// <html suppressHydrationWarning data-scrollbar="mac" className={`${sans.variable} ${heading.variable}`}>
//   <body><ThemeProvider><ScrollbarProvider>{children}</ScrollbarProvider></ThemeProvider></body>
```

### Vite

Everything lands under `src/`: the tokens in `src/styles/koala.css`, imported from `src/index.css`. There is no `next/font`, so `init` wires the faces itself: it installs `@fontsource-variable/inter` and `@fontsource-variable/dm-sans` and declares `--font-sans` / `--font-heading` in the stylesheet. They ship with your app and need no font CDN, which also suits a Tauri or Electron shell with a strict content policy. Wrap the app in the theme and scrollbar providers in `src/main.tsx`:

```tsx
import { ThemeProvider } from "@/components/theme-provider"
import { ScrollbarProvider } from "@/components/scrollbar-provider"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <ScrollbarProvider>
        <App />
      </ScrollbarProvider>
    </ThemeProvider>
  </StrictMode>,
)
```

A single-theme app pins it: `<ThemeProvider forcedTheme="dark">`. The scrollbar style is set in `index.html` (see Scrollbars below). `init` adds the `@/*` alias to a tsconfig that is plain JSON; one with comments (create-vite's) gets the line to add by hand, in `tsconfig.json` and `tsconfig.app.json`, and Vite needs it too (`resolve.alias`).

### TanStack Start, React Router and Astro

The fonts and tokens are wired like in Vite, into the stylesheet each generator writes (`src/styles.css`, `app/app.css`, `src/styles/global.css`), and the `@/*` alias is added for you; their Vite configs already read it. A React Router app keeps Koala's files under `app/`, beside its own code. What is left are the theme and scrollbar providers:

- **TanStack Start**: around `{children}` in `RootDocument` (`src/routes/__root.tsx`), with `suppressHydrationWarning` and `data-scrollbar` on `<html>`.
- **React Router**: around `{children}` in `Layout` (`app/root.tsx`), with `suppressHydrationWarning` and `data-scrollbar` on `<html>`.
- **Astro**: the theme provider inside each React island, since islands share no React root, and `ScrollbarProvider` in one of them; `data-scrollbar` goes on `<html>` in your layout. Import the stylesheet from your layout's frontmatter if no page does yet; `init` says when.

### Scrollbars

`koala.css` styles every scroller in the document, menus and dialogs included, from one attribute on `<html>`: `data-scrollbar="native | mac | windows | hidden"`. Leave it off and the browser draws its own bar, exactly as before Koala. Set it in the markup, so the bar is right from the first paint, and mount `ScrollbarProvider` once: it shows the macOS bar while you scroll (without it, that bar only appears under the pointer), runs `data-scroll-lock="free"` (the page keeps scrolling under a dialog), and gives a settings screen `useScrollbar()` to switch the style. <https://www.koalaui.com/docs/foundations/scrollbars>

### Coming from shadcn/ui

`init` replaces shadcn's stock `lib/utils.ts` (Koala's `cn` has the same signature; `lib/tv.ts` needs the merge config next to it). Swap components one at a time: delete `components/ui/<name>.tsx`, then `add <name>`. `add` refuses while such a flat file is there, for the component and for every Koala component it pulls in, because `@/components/ui/<name>` would resolve to the file instead of Koala's folder. The full map: <https://www.koalaui.com/docs/migrating-from-shadcn>.

Your tsconfig needs the `@/*` path alias; `init` tells you if it is missing.

## Updating

The code is yours, so updates never land on their own. Every install is recorded in `koala.json` (commit it): the version of each item and a fingerprint of each file as written.

```bash
npx koalaui-cli@latest diff            # what has an update, and which files you edited
npx koalaui-cli@latest diff button     # the line changes for one item
npx koalaui-cli@latest update          # replace untouched files; edited files are kept and listed
npx koalaui-cli@latest update button --force   # take Koala's version even over your edits
```

An installed item that is PRO on a machine with no license is skipped with a warning, and `diff` and `update` carry on with the rest. Activate a license to update it.

## Agent skill

Coding agents write better Koala code when they read Koala's rules and docs instead of guessing props. `skill` installs the Koala UI agent skill into your project: `SKILL.md` (the house rules, tokens and themes, how to install and update) and one reference per component, generated from the docs.

```bash
npx koalaui-cli@latest skill                         # writes .claude/skills/koala-ui/
npx koalaui-cli@latest skill --dir docs/koala-skill  # or anywhere else
```

With a license activated on the machine, `skill` also writes a reference for every Pro component, examples included, fetched with your seat like Pro source. They are licensed to you: keep them out of a public repo. Run `skill` again after `login` to add them.

Claude Code loads project skills from `.claude/skills/`, so a new session picks it up. For Cursor, Codex and other agents, add a line to your `AGENTS.md` (or a Cursor rule) telling the agent to read `.claude/skills/koala-ui/SKILL.md` before writing UI. Run `skill` again after an update to refresh it: it replaces the folder's files and removes references a newer skill no longer has.

## MCP server

`koalaui mcp` runs the CLI as an [MCP](https://modelcontextprotocol.io) server over stdio, so a coding agent can look Koala up and install it on its own. It has three tools:

| Tool | What it does |
| --- | --- |
| `search_components(query, kind?)` | Searches the catalog (components, sections, page examples) and returns each match's name, kind, tier (free or pro) and a one-line description |
| `get_component(name)` | Returns the item's docs as markdown (the agent skill's reference: API, usage, examples) plus its registry metadata: files, dependencies, tier |
| `add_component(names[])` | Installs the items into the project like `add`, running `init` first when the project has no Koala setup, and returns the files written |

Register it once with your agent:

```bash
# Claude Code
claude mcp add koalaui -- npx -y koalaui-cli mcp

# Codex
codex mcp add koalaui -- npx -y koalaui-cli mcp

# Cursor: writes .cursor/mcp.json
npx koalaui-cli@latest mcp init --client cursor

# VS Code (Copilot agent mode): writes .vscode/mcp.json
npx koalaui-cli@latest mcp init --client vscode
```

`mcp init` merges into an existing file and leaves the other servers in it alone. A `koalaui` entry you changed is kept (`--force` replaces it), and a file with comments is not touched: the CLI prints the lines to add instead. The entry it writes is `npx -y koalaui-cli mcp`.

The server installs into the folder the client opens it in: the workspace root the client reports, else its working directory, else `--cwd <dir>`; `add_component` also takes a `cwd` for a package in a monorepo. Pro items go through the license activated on the machine, as in the terminal: run `login <key>` once. Without one, `get_component` explains that an item is Pro and `add_component` returns the paywall message, so the agent can tell you instead of rebuilding the item. The server writes nothing to stdout but JSON-RPC; its logs and the package manager's output go to stderr.

## PRO access

Buy a license at <https://www.koalaui.com/pro>. Your key comes by email with your receipt, and the page you land on after paying shows it too. Activate it once per machine:

```bash
npx koalaui-cli@latest login 38b1460a-5104-4067-a91d-77b872934d51
npx koalaui-cli@latest add hero-section-3
```

Activating claims one seat of your plan and saves the key and the seat's id to `~/.koalaui/config.json`, readable by you only. Every Pro install presents both, so a key alone installs nothing. `whoami` shows the active license; `logout` releases the seat and forgets the key, so run it before you wipe a machine.

Your key is exchanged for the source at the entitlement API, which checks the license and the seat and sends the files back stamped with a fingerprint of your license (never the key itself). You never receive a GitHub token, and no repo access is granted to your account. You can also read the Pro source on the website: unlock it at <https://www.koalaui.com/account>.

### Templates

A template is a whole site: a Next.js project with its pages, its design layer and the Koala UI components it uses. It installs into a new, empty folder:

```bash
npx koalaui-cli@latest template pipeline-b2b my-site
cd my-site && npm run dev
```

The CLI writes the source, downloads the pictures from the template's live demo and checks each one against the size and sha256 in `template.json`, then runs `npm ci` (skip it with `--no-install`). Everything lands in a temporary folder first and moves into place at the end, so a failed download leaves nothing behind. `list` shows the templates in their own group.

### CI and agents

A CI run must not activate a seat each time. Activate one seat for CI once, from your machine, without saving it:

```bash
npx koalaui-cli@latest login <key> --name ci --no-save
# prints KOALAUI_LICENSE=… and KOALAUI_INSTANCE=…
```

Store both as CI secrets; the CLI reads them from the environment. `whoami --ci` prints the same two lines for the seat on your machine. On CI, `login` refuses to run without `--no-save`. Coding agents on your machine use your saved seat and need nothing extra.

> Maintainers only: a GitHub token with read access to the private repo also works, resolved from `$KOALAUI_TOKEN`, `$GH_TOKEN`, `$GITHUB_TOKEN` or `gh auth token`. A license always takes priority.

## Commands

| Command | Description |
| --- | --- |
| `init` | Set up tokens, core lib helpers and base deps |
| `add <item...>` | Copy items (and their deps) into your project |
| `list` | List available items (free + pro) |
| `diff [item...]` | Show what changed upstream since you installed |
| `update [item...]` | Update installed items, keeping files you edited |
| `template <name> [dir]` | Start a new site from a PRO template, in an empty folder |
| `skill` | Write the Koala UI agent skill into `.claude/skills/koala-ui/` (`--dir` for elsewhere) |
| `mcp` | Run the MCP server for coding agents, over stdio |
| `mcp init --client cursor|vscode` | Register the server in `.cursor/mcp.json` or `.vscode/mcp.json` |
| `login <key>` | Activate your PRO license on this machine (claims a seat) |
| `logout` | Release this machine's seat and forget the key |
| `whoami` | Show the active license (`--ci` prints the env lines) |

## Options

| Flag | Description |
| --- | --- |
| `--cwd <dir>` | Target project root (default: current directory) |
| `--license <key>` | PRO license key (overrides saved / `$KOALAUI_LICENSE`) |
| `--instance <id>` | Seat to use (overrides `$KOALAUI_INSTANCE` / saved) |
| `--name <label>` | `login`: the seat's label (default: the hostname) |
| `--no-save` | `login`: activate without saving; prints the ids for CI |
| `--api <url>` | Entitlement API base (overrides `$KOALAUI_API`; https only, never saved) |
| `--dir <path>` | `skill`: where to write the skill (default: `.claude/skills/koala-ui`) |
| `--registry <dir>` | Read FREE files from a local checkout instead of the repo (dev) |
| `--pro <dir>` | Read PRO files from a local checkout (dev; default `../koala-ui-pro`) |
| `--branch <branch>` | Branch (default: `main`) |
| `--token <token>` | GitHub token (maintainer PRO access) |
| `--overwrite` | Overwrite files that already exist |
| `--force` | `update`: also replace files you edited; `mcp init`: replace a `koalaui` entry you changed |
| `--client <name>` | `mcp init`: `cursor` or `vscode` |
| `--no-install` | Write files but skip the package-manager install |

## Requirements

React 19, Tailwind CSS v4, and a project that resolves the `@/*` path alias. Next.js, TanStack Start, React Router, Astro and Vite are set up automatically; any other React setup works through the stylesheet that imports Tailwind. The package manager is auto-detected (npm / pnpm / yarn / bun) from your lockfile.

"use client"

import * as React from "react"
import { ArrowsOutLineVertical } from "@/lib/icons"

import { useCodeHighlighter, type CodeToken } from "@/lib/code-highlighter"
import { useLabels } from "@/lib/labels"
import { tv, type VariantProps } from "@/lib/tv"
import { AnimatedLabel } from "@/components/ui/animated-label"
import { Button } from "@/components/ui/button"

type TokenType =
  | "comment"
  | "string"
  | "keyword"
  | "number"
  | "function"
  | "tag"
  | "attribute"
  | "punctuation"
  | "flag"
  | "text"
  | "prompt"
  | "output"
  | "success"

const TOKEN_CLASS: Record<TokenType, string> = {
  comment: "text-muted-foreground italic",
  string: "text-syntax-string",
  keyword: "text-muted-foreground",
  number: "text-foreground",
  function: "text-foreground",
  tag: "text-foreground",
  attribute: "text-muted-foreground",
  punctuation: "text-muted-foreground/80",
  flag: "text-muted-foreground",
  text: "text-foreground",
  prompt: "text-muted-foreground/60 select-none",
  output: "text-muted-foreground",
  success: "inline-block w-[1ch] text-success",
}

type Grammar = "tsx" | "bash" | "console" | "css"

const GRAMMARS: Record<Grammar, [TokenType, RegExp][]> = {
  tsx: [
    ["comment", /\/\/[^\n]*|\/\*[\s\S]*?\*\//],
    ["text", /(?<=>)(?=[^<>{}()=;&|\n]*[A-Za-z])[^<>{}()=;&|\n]+(?=<)/],
    ["text", /(?<=>\n[ \t]*)(?=[^<>{}()=;&|\n]*[A-Za-z])[^<>{}()=;&|\n]+(?=\n[ \t]*<)/],
    ["string", /`(?:\\[\s\S]|[^\\`])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/],
    [
      "keyword",
      /\b(?:import|from|export|default|const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|class|extends|implements|interface|type|enum|namespace|async|await|yield|of|in|instanceof|typeof|keyof|as|satisfies|public|private|protected|readonly|static|get|set|true|false|null|undefined|void|never|this|super)\b/,
    ],
    ["attribute", /[A-Za-z_$][\w$-]*(?==(?!=))/],
    ["number", /\b(?:0x[\da-fA-F]+|\d+(?:\.\d+)?(?:e[+-]?\d+)?)\b/],
    ["function", /\b[A-Za-z_$][\w$]*(?=\s*\()/],
    ["tag", /(?<=<\/?)[a-z][\w.-]*/],
    ["tag", /\b[A-Z][\w$]*\b/],
    ["punctuation", /=>|\.{3}|[{}()[\].,;:]|[=<>+\-*/%!&|?~]+/],
  ],
  bash: [
    ["comment", /#[^\n]*/],
    ["string", /"(?:\\.|[^"\\])*"|'[^']*'/],
    ["flag", /(?<=\s)--?[A-Za-z][\w-]*/],
  ],
  console: [
    ["comment", /#[^\n]*/],
    ["prompt", /^\$(?= )/],
    ["success", /^[✓✔](?= )/],
    ["output", /(?<=^(?:[✓✔] )?)(?![$#\n])[^\n]+/],
    ["string", /"(?:\\.|[^"\\])*"|'[^']*'/],
    ["flag", /(?<=\s)--?[A-Za-z][\w-]*/],
  ],
  css: [
    ["comment", /\/\*[\s\S]*?\*\//],
    ["string", /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/],
    ["keyword", /@[\w-]+|:root\b|::?[\w-]+/],
    ["function", /[A-Za-z][\w-]*(?=\()/],
    ["number", /#[0-9a-fA-F]{3,8}\b|-?\b\d+(?:\.\d+)?(?:rem|px|em|%|deg|m?s|fr|vh|vw)?\b/],
  ],
}


type Token = { type?: TokenType; value: string }

function tokenize(code: string, lang: Grammar): Token[] {
  const grammar = GRAMMARS[lang]
  const master = new RegExp(
    grammar.map(([, re]) => `(${re.source})`).join("|"),
    "gm",
  )
  const tokens: Token[] = []
  let last = 0
  let match: RegExpExecArray | null

  while ((match = master.exec(code))) {
    if (match.index > last) {
      tokens.push({ value: code.slice(last, match.index) })
    }
    const groupIndex = grammar.findIndex((_, i) => match![i + 1] !== undefined)
    tokens.push({ type: grammar[groupIndex][0], value: match[0] })
    last = match.index + match[0].length
    if (match[0].length === 0) master.lastIndex++
  }
  if (last < code.length) tokens.push({ value: code.slice(last) })
  return tokens
}

function splitLines(tokens: Token[], lineCount: number): Token[][] {
  const lines: Token[][] = [[]]
  for (const tok of tokens) {
    tok.value.split("\n").forEach((part, i) => {
      if (i > 0) lines.push([])
      if (part) lines[lines.length - 1].push({ type: tok.type, value: part })
    })
  }
  return lines.slice(0, lineCount)
}

export type CodeSnippetLineMark = "added" | "removed"

const LINE_MARK: Record<CodeSnippetLineMark, string> = {
  added: "bg-success/8",
  removed: "bg-destructive/8",
}
const GUTTER_MARK: Record<CodeSnippetLineMark, string> = {
  added: "bg-success/8 text-success-strong before:bg-success",
  removed: "bg-destructive/8 text-destructive-strong before:bg-destructive",
}

/** Fewer hidden lines than this and the fold row would cost as much room as the lines it hides. */
const MIN_FOLD = 4

type Fold = { start: number; end: number }
type Segment = ({ kind: "fold" } & Fold) | { kind: "line"; n: number }

/** The old and new file's number for each line of a diff. */
function splitNumbers(marks: (CodeSnippetLineMark | undefined)[], oldStart: number, newStart: number) {
  let oldLine = oldStart
  let newLine = newStart
  return marks.map((mark) => ({
    old: mark === "added" ? null : oldLine++,
    new: mark === "removed" ? null : newLine++,
  }))
}

/** The runs of unchanged lines to fold, keeping `context` lines beside every change. */
function foldRuns(marks: (CodeSnippetLineMark | undefined)[], context: number | null): Fold[] {
  if (context === null || !marks.some(Boolean)) return []
  const last = marks.length - 1
  const folds: Fold[] = []
  for (let i = 0; i <= last; i++) {
    if (marks[i]) continue
    let j = i
    while (j < last && !marks[j + 1]) j++
    const start = i === 0 ? 0 : i + context
    const end = j === last ? last : j - context
    if (end - start + 1 >= MIN_FOLD) folds.push({ start, end })
    i = j
  }
  return folds
}

const LANG_LABEL: Record<string, string> = {
  tsx: "TSX",
  ts: "TS",
  js: "JS",
  css: "CSS",
  bash: "Bash",
  sh: "Shell",
  text: "Text",
  json: "JSON",
  py: "Python",
  python: "Python",
  go: "Go",
  rust: "Rust",
  rs: "Rust",
  sql: "SQL",
  yaml: "YAML",
  yml: "YAML",
  html: "HTML",
  swift: "Swift",
  kotlin: "Kotlin",
  java: "Java",
  ruby: "Ruby",
  php: "PHP",
}
export const codeSnippetVariants = tv({
  slots: {
    root: [
      "group/snippet relative overflow-hidden rounded-lg bg-(--well) text-foreground ring-1 ring-edge/60",
      "[--well:color-mix(in_oklab,var(--muted)_40%,var(--background))]",
      "has-[[data-slot=code-snippet-pre]:focus-visible]:ring-2 has-[[data-slot=code-snippet-pre]:focus-visible]:ring-focus",
    ],
    viewport: "relative",
    dock: "absolute top-3.5 right-0 z-10 flex bg-(--well) px-2",
    lead: "before:pointer-events-none before:absolute before:inset-y-0 before:right-full before:w-4 before:bg-linear-to-r before:from-transparent before:to-(--well) before:content-['']",
    dockFade: [
      "opacity-0 transition-opacity duration-fast ease-out",
      "group-hover/snippet:opacity-100 has-focus-visible:opacity-100 pointer-coarse:opacity-100 has-data-copied:opacity-100",
    ],
    copy: "text-muted-foreground",
    name: "text-xs text-muted-foreground data-[active]:text-foreground hover:text-accent-foreground",
    sizer: "pointer-events-none invisible absolute top-0 left-0 px-2 font-medium whitespace-pre",
    scroller: "flex font-mono text-sm leading-6",
    gutter: "shrink-0 py-4 text-right text-muted-foreground tabular-nums select-none",
    gutterCell: "relative block min-h-lh pr-3 pl-4 before:absolute before:inset-y-0 before:left-0 before:w-0.5",
    gutterNumber: "min-w-[calc(var(--digits)*1ch)] text-right",
    fold: [
      "grid grid-rows-[1fr] transition-[grid-template-rows,opacity] duration-base ease-out",
      "data-[open]:grid-rows-[0fr] data-[open]:opacity-0 motion-reduce-fade",
    ],
    foldBody: [
      "grid grid-rows-[0fr] transition-[grid-template-rows] duration-base ease-out",
      "data-[open]:grid-rows-[1fr] motion-reduce-fade",
    ],
    foldClip: "block min-h-0 overflow-hidden",
    foldGutter: [
      "flex h-8 cursor-pointer items-center justify-center bg-muted/70 text-muted-foreground/60",
      "transition-colors duration-fast ease-out in-data-[hover]:text-foreground",
    ],
    foldRow: "block h-8 bg-muted/70",
    foldButton: [
      "sticky left-0 flex h-full cursor-pointer items-center px-3 font-sans text-xs text-muted-foreground tabular-nums",
      "before:absolute before:inset-x-0 before:-inset-y-1 before:content-['']",
      "outline-none transition-colors duration-fast ease-out in-data-[hover]:text-foreground",
      "focus-visible:text-foreground focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset",
    ],
    pre: "min-w-0 flex-1 overflow-x-auto py-4 outline-none",
    code: "block w-max min-w-full pr-10",
    line: "-mr-10 block min-h-lh pr-10 transition-colors duration-slow ease-out data-[highlight]:bg-muted",
    more: "flex h-10 items-center pl-2.5",
  },
  variants: {
    numbered: {
      true: { line: "pl-1" },
      false: { line: "pl-4" },
    },
    wrap: {
      true: { pre: "overflow-x-visible", code: "w-auto min-w-0", line: "whitespace-pre-wrap break-words" },
      false: {},
    },
    split: {
      true: { gutterCell: "flex justify-end gap-3" },
      false: {},
    },
  },
})

export type CodeSnippetLang = "tsx" | "ts" | "js" | "css" | "bash" | "sh" | "text" | (string & {})

/** The built-in grammar for a language, by its usual names, or `null` to leave it plain. */
function builtinGrammar(lang: string, code: string): Grammar | null {
  if (/^(?:tsx|jsx|ts|typescript|mts|cts|js|javascript|mjs|cjs|json|jsonc)$/.test(lang)) return "tsx"
  if (/^(?:css|scss|less)$/.test(lang)) return "css"
  if (/^(?:bash|sh|shell|zsh|console|terminal|shellscript)$/.test(lang)) return /^\$ /m.test(code) ? "console" : "bash"
  return null
}

/**
 * The provided highlighter's lines for `code`, once they arrive. While a block streams, the code
 * outgrows the last answer between calls: its finished lines keep their color and only the line
 * being written waits, plain, so nothing flickers back to the built-in grammar.
 */
function useHighlightedLines(code: string, lang: string, enabled: boolean): CodeToken[][] | null {
  const highlighter = useCodeHighlighter()
  const [result, setResult] = React.useState<{ code: string; lang: string; lines: CodeToken[][] } | null>(null)

  React.useEffect(() => {
    if (!highlighter || !enabled) return
    let current = true
    Promise.resolve(highlighter(code, lang)).then(
      (lines) => {
        if (current) setResult(lines ? { code, lang, lines } : null)
      },
      () => {
        if (current) setResult(null)
      },
    )
    return () => {
      current = false
    }
  }, [highlighter, enabled, code, lang])

  if (!highlighter || !enabled || !result || result.lang !== lang) return null
  if (result.code === code) return result.lines
  if (!code.startsWith(result.code)) return null
  const done = result.lines.slice(0, -1)
  const rest = code.split("\n").slice(done.length)
  return [...done, ...rest.map((value) => (value ? [{ value }] : []))]
}

const LINE_HEIGHT = 24
const PAD_TOP = 16
/** Below this width the name would cut into the first line: the block keeps only Copy. */
const NAME_MIN_WIDTH = 480

const coarseQuery = () => (typeof window.matchMedia === "function" ? window.matchMedia("(pointer: coarse)") : null)
const subscribeCoarse = (onChange: () => void) => {
  const mq = coarseQuery()
  mq?.addEventListener("change", onChange)
  return () => mq?.removeEventListener("change", onChange)
}
const coarseNow = () => coarseQuery()?.matches ?? false
const coarseServer = () => false

export interface CodeSnippetProps
  extends Omit<React.ComponentProps<"div">, "children">,
    Omit<VariantProps<typeof codeSnippetVariants>, "numbered" | "split"> {
  code: string
  /**
   * The language. TSX, TS, JS (and JSON), CSS and shell are highlighted out of the box; any other
   * reads as plain text unless a `CodeHighlighterProvider` above knows it.
   */
  lang?: CodeSnippetLang
  /** Rests faint in the top corner and turns into Copy on hover. */
  filename?: string
  /** With no file name, the language rests in that corner instead: a code block in a reply. */
  showLang?: boolean
  /** @deprecated The block has no window chrome; kept so old call sites still compile. */
  dots?: boolean
  /** @deprecated The block is one surface; kept so old call sites still compile. */
  inset?: boolean
  /** Off where the block sits under a toolbar that already copies it. */
  copyable?: boolean
  /**
   * Line numbers in a gutter. `"split"` gives a diff two columns, the old file's number and the
   * new one's: a removed line has no new number, an added line no old one.
   */
  showLineNumbers?: boolean | "split"
  /** The first line's number, in the new file when the gutter is split. */
  startLine?: number
  /** The first line's number in the old file, for a split gutter. Defaults to `startLine`. */
  oldStartLine?: number
  /** Lines to mark, by their position in the snippet (counting from `startLine`). */
  diff?: { added?: number[]; removed?: number[] }
  highlightLines?: number[]
  /**
   * Fold long runs of unchanged lines in a diff into a row that opens them in place. `true` keeps
   * three lines of context around each change, a number keeps that many.
   */
  foldUnchanged?: boolean | number
  collapsible?: boolean
  collapsedHeight?: number
  /** Fold long lines instead of scrolling sideways: for a prompt or prose, not shaped code. */
  wrap?: boolean
}

export function CodeSnippet({
  code,
  lang = "tsx",
  filename,
  showLang = false,
  dots,
  inset,
  copyable = true,
  showLineNumbers = false,
  startLine = 1,
  oldStartLine,
  diff,
  highlightLines,
  foldUnchanged = false,
  collapsible = false,
  collapsedHeight = 320,
  wrap = false,
  className,
  ...props
}: CodeSnippetProps) {
  void [dots, inset]
  const split = showLineNumbers === "split"
  const slots = codeSnippetVariants({ numbered: Boolean(showLineNumbers), wrap, split })
  const grammar = builtinGrammar(lang, code)
  const session = grammar === "console"
  const tokens = React.useMemo(() => (grammar ? tokenize(code, grammar) : [{ value: code }]), [code, grammar])
  const lineCount = code.replace(/\n+$/, "").split("\n").length
  const builtinLines = React.useMemo(() => splitLines(tokens, lineCount), [tokens, lineCount])
  const highlighted = useHighlightedLines(code, lang, lang !== "text" && !session)
  const lines = highlighted ? highlighted.slice(0, lineCount) : builtinLines
  const settle = highlighted ? " transition-colors duration-base ease-out starting:text-foreground" : ""
  const markOf = (n: number): CodeSnippetLineMark | undefined =>
    diff?.added?.includes(n) ? "added" : diff?.removed?.includes(n) ? "removed" : undefined
  const marks = lines.map((_, n) => markOf(startLine + n))
  const labels = useLabels()

  const numbers = split ? splitNumbers(marks, oldStartLine ?? startLine, startLine) : null
  const digits = numbers
    ? String(Math.max(...numbers.flatMap((pair) => [pair.old ?? 0, pair.new ?? 0]))).length
    : 0

  const context = foldUnchanged === true ? 3 : typeof foldUnchanged === "number" ? foldUnchanged : null
  const folds = foldRuns(marks, context)
  const [openFolds, setOpenFolds] = React.useState<ReadonlySet<number>>(() => new Set())
  const [hoveredFold, setHoveredFold] = React.useState<number | null>(null)
  const openFold = (start: number) => {
    setOpenFolds((prev) => new Set(prev).add(start))
    setHoveredFold(null)
  }

  const segments: Segment[] = []
  for (let n = 0; n < lines.length; ) {
    const fold = folds.find((f) => f.start === n)
    if (fold) {
      segments.push({ kind: "fold", ...fold })
      n = fold.end + 1
    } else {
      segments.push({ kind: "line", n })
      n++
    }
  }

  const renderColumn = (
    line: (n: number) => React.ReactNode,
    row: (fold: Fold, open: boolean) => React.ReactNode,
  ) =>
    segments.map((segment) => {
      if (segment.kind === "line") return line(segment.n)
      const open = openFolds.has(segment.start)
      const hidden: number[] = []
      for (let n = segment.start; n <= segment.end; n++) hidden.push(n)
      return (
        <React.Fragment key={`fold-${segment.start}`}>
          <span
            data-slot="code-snippet-fold"
            data-open={open || undefined}
            data-hover={hoveredFold === segment.start || undefined}
            inert={open || undefined}
            className={slots.fold()}
            onPointerEnter={() => setHoveredFold(segment.start)}
            onPointerLeave={() => setHoveredFold(null)}
          >
            <span className={slots.foldClip()}>{row(segment, open)}</span>
          </span>
          <span data-open={open || undefined} className={slots.foldBody()}>
            <span className={slots.foldClip()}>{open ? hidden.map(line) : null}</span>
          </span>
        </React.Fragment>
      )
    })

  const rootRef = React.useRef<HTMLDivElement>(null)
  const [wide, setWide] = React.useState(true)
  React.useLayoutEffect(() => {
    const el = rootRef.current
    if (!el) return
    const measure = () => setWide(el.offsetWidth >= NAME_MIN_WIDTH)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const label = filename ?? (showLang && lang !== "text" ? (LANG_LABEL[lang] ?? lang) : undefined)
  const nameSlot = copyable && Boolean(label) && wide
  const coarse = React.useSyncExternalStore(subscribeCoarse, coarseNow, coarseServer)
  const [hovered, setHovered] = React.useState(false)
  const [focused, setFocused] = React.useState(false)
  const active = hovered || focused || coarse

  const sizerA = React.useRef<HTMLSpanElement>(null)
  const sizerB = React.useRef<HTMLSpanElement>(null)
  const [reserve, setReserve] = React.useState(0)
  React.useLayoutEffect(() => {
    if (!copyable) return
    const a = sizerA.current
    const b = sizerB.current
    if (!a) return
    const measure = () => setReserve(Math.ceil(Math.max(a.offsetWidth, b?.offsetWidth ?? 0)) + 24)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(a)
    if (b) ro.observe(b)
    return () => ro.disconnect()
  }, [copyable, nameSlot, label])

  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef<number | null>(null)
  React.useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current)
    },
    [],
  )

  async function copy() {
    const text = session
      ? code
          .split("\n")
          .filter((line) => line.startsWith("$ "))
          .map((line) => line.slice(2))
          .join("\n")
      : code
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      return
    }
    setCopied(true)
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 1500)
  }

  const contentRef = React.useRef<HTMLDivElement>(null)
  const [contentHeight, setContentHeight] = React.useState<number | null>(null)
  const [expanded, setExpanded] = React.useState(false)
  React.useLayoutEffect(() => {
    if (!collapsible) return
    const el = contentRef.current
    if (!el) return
    const measure = () => setContentHeight(el.offsetHeight)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [collapsible, code])

  const preRef = React.useRef<HTMLPreElement>(null)
  const [scrollsX, setScrollsX] = React.useState(false)
  React.useLayoutEffect(() => {
    const el = preRef.current
    if (!el) return
    const measure = () => setScrollsX(el.scrollWidth > el.clientWidth + 1)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [code])

  const overflows = collapsible && contentHeight !== null && contentHeight > collapsedHeight + 40
  const hiddenCount = lines.length - Math.floor((collapsedHeight - PAD_TOP) / LINE_HEIGHT)
  const viewportStyle = overflows ? { height: expanded ? (contentHeight ?? 0) : collapsedHeight } : undefined

  return (
    <div
      ref={rootRef}
      data-slot="code-snippet"
      className={slots.root({ className })}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      {...props}
    >
      {copyable && (
        <>
          <span ref={sizerA} aria-hidden className={slots.sizer({ className: "text-xs" })}>
            Copied
          </span>
          {nameSlot && (
            <span ref={sizerB} aria-hidden className={slots.sizer({ className: "text-xs" })}>
              {label}
            </span>
          )}
        </>
      )}

      {nameSlot && (
        <span className={slots.dock({ className: slots.lead() })}>
          <Button
            type="button"
            variant="subtle"
            size="xs"
            onClick={copy}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            data-slot="code-snippet-copy"
            data-active={active || copied || undefined}
            aria-label={copied ? "Copied" : `Copy ${label}`}
            className={slots.name()}
          >
            <AnimatedLabel align="end" swapKey={copied ? "copied" : active ? "copy" : "name"}>
              {copied ? "Copied" : active ? "Copy" : label}
            </AnimatedLabel>
          </Button>
        </span>
      )}

      {copyable && !nameSlot && (
        <span className={slots.dock({ className: slots.dockFade() })}>
          <Button
            type="button"
            variant="subtle"
            size="xs"
            onClick={copy}
            data-slot="code-snippet-copy"
            data-copied={copied || undefined}
            aria-label={copied ? "Copied" : "Copy code"}
            className={slots.copy()}
          >
            <AnimatedLabel swapKey={copied ? "copied" : "copy"}>{copied ? "Copied" : "Copy"}</AnimatedLabel>
          </Button>
        </span>
      )}

      <div
        data-slot="code-snippet-viewport"
        className={slots.viewport({
          className: overflows
            ? `overflow-hidden transition-[height] duration-slow ease-out motion-reduce-fade ${expanded ? "" : "fade-b [--fade-size:6rem]"}`
            : undefined,
        })}
        style={viewportStyle}
      >
        <div ref={contentRef} data-slot="code-snippet-scroller" className={slots.scroller()}>
          {showLineNumbers && (
            <div
              data-slot="code-snippet-gutter"
              aria-hidden
              className={slots.gutter()}
              style={numbers ? ({ "--digits": digits } as React.CSSProperties) : undefined}
            >
              {renderColumn(
                (i) => {
                  const mark = marks[i]
                  return (
                    <span
                      key={i}
                      data-diff={mark}
                      className={slots.gutterCell({ className: mark && GUTTER_MARK[mark] })}
                    >
                      {numbers ? (
                        <>
                          <span className={slots.gutterNumber()}>{numbers[i].old}</span>
                          <span className={slots.gutterNumber()}>{numbers[i].new}</span>
                        </>
                      ) : (
                        startLine + i
                      )}
                    </span>
                  )
                },
                (fold) => (
                  <span className={slots.foldGutter()} onClick={() => openFold(fold.start)}>
                    <ArrowsOutLineVertical weight="bold" className="size-4" />
                  </span>
                ),
              )}
            </div>
          )}
          <pre ref={preRef} data-slot="code-snippet-pre" tabIndex={scrollsX ? 0 : undefined} className={slots.pre()}>
            <code className={slots.code()}>
              {renderColumn((n) => {
                const line = lines[n]
                const mark = marks[n]
                return (
                  <span
                    key={n}
                    data-slot="code-snippet-line"
                    data-diff={mark}
                    data-highlight={(!mark && highlightLines?.includes(startLine + n)) || undefined}
                    style={n === 0 && copyable && reserve ? { paddingRight: reserve } : undefined}
                    className={slots.line({ className: mark && LINE_MARK[mark] })}
                  >
                    {mark && (
                      <span className="sr-only select-none">
                        {mark === "added" ? "Added: " : "Removed: "}
                      </span>
                    )}
                    {line.map((tok, i) =>
                      tok.type ? (
                        <span key={i} data-token={tok.type} className={TOKEN_CLASS[tok.type] + settle}>
                          {tok.value}
                        </span>
                      ) : (
                        <span key={i}>{tok.value}</span>
                      ),
                    )}
                    {n < lines.length - 1 && <span className="hidden">{"\n"}</span>}
                  </span>
                )
              }, (fold, open) => {
                const count = fold.end - fold.start + 1
                return (
                  <span className={slots.foldRow()}>
                    <button
                      type="button"
                      tabIndex={open ? -1 : undefined}
                      aria-expanded={open}
                      aria-label={labels.showUnchangedLines(count)}
                      onClick={() => openFold(fold.start)}
                      className={slots.foldButton()}
                    >
                      <span aria-hidden className="select-none">{labels.unchangedLines(count)}</span>
                    </button>
                  </span>
                )
              })}
            </code>
          </pre>
        </div>
      </div>

      {overflows && (
        <div className={slots.more()}>
          <Button
            type="button"
            variant="subtle"
            size="xs"
            aria-expanded={expanded}
            onClick={() => setExpanded((v) => !v)}
          >
            <AnimatedLabel swapKey={expanded ? "less" : "more"} align="start" className="tabular-nums">
              {expanded ? "Show less" : wrap || hiddenCount < 1 ? "Show more" : `Show ${hiddenCount} more lines`}
            </AnimatedLabel>
          </Button>
        </div>
      )}
    </div>
  )
}

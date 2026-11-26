"use client"

import * as React from "react"

import { duration } from "@/lib/motion"

/**
 * Streaming text, the Koala way ("ink settling"): what arrives in bursts is let out at a steady word
 * pace, nothing fades, blurs or blinks, and only the freshest words come in lighter and settle to
 * full ink as newer ones push them back. Shared by `Markdown` and `MessageContent`.
 */

/** Ink of the freshest words, newest first. Anything older is full ink. */
const TAIL = [0.4, 0.55, 0.7, 0.82, 0.92]

/** Characters a second at rest (about 24 words), and how long a backlog may take to clear. */
const PACE = 144
const CATCH_UP = 1.2 // seconds, while the reply is still arriving
const DRAIN = 0.25 // seconds, once it has all arrived

/** A blank line: a new block (paragraph, list) starts here. */
const BLOCK_BREAK = /\n[ \t]*\n/

/** The end of the last whole word at or before `at`, so a word is let out whole or not at all. */
function wordEnd(text: string, at: number, complete: boolean) {
  if (at >= text.length) return complete ? text.length : text.search(/\s*\S*$/)
  const cut = text.slice(0, at + 1).search(/\s\S*$/)
  return cut === -1 ? 0 : cut
}

export interface PacedText {
  /** The part of the text to show now. */
  text: string
  /** Render in streaming mode: true while text arrives, drains, and its tail settles. */
  live: boolean
  /** The whole tail should be at full ink: a block just ended, or the reply is done. */
  settle: boolean
}

/**
 * Lets `text` out at a steady pace while `streaming`. Text already there on mount shows at once, so
 * only what arrives later is paced. Before a new block it holds until the tail has dried, and once
 * the reply is done it drains the rest, lets the tail settle, then hands back plain text.
 */
export function usePacedText(text: string, streaming: boolean): PacedText {
  const source = React.useRef({ text, streaming })
  React.useLayoutEffect(() => {
    source.current = { text, streaming }
  })

  const [shown, setShown] = React.useState(text.length)
  const [settling, setSettling] = React.useState(false)
  const [live, setLive] = React.useState(streaming)
  // Streaming mode on as soon as text starts arriving.
  if (streaming && !live) setLive(true)
  // Text that changes outside a stream is not paced: it shows as it is.
  if (!streaming && !live && shown !== text.length) setShown(text.length)

  // One loop at a time, kept across renders; it runs while text arrives or a backlog is left.
  const loop = React.useRef({ frame: 0, released: text.length, pos: text.length, last: 0, holdUntil: 0, heldAt: -1 })
  React.useEffect(() => {
    const state = loop.current
    if (!streaming && !live) state.released = state.pos = text.length
    if (state.frame || (!streaming && state.released >= text.length)) return
    state.last = 0
    state.frame = requestAnimationFrame(function tick(now) {
      const { text, streaming } = source.current
      if (state.released > text.length) state.released = state.pos = text.length // the text was replaced
      // Real elapsed time, so a throttled frame rate keeps pace; capped after a hidden tab.
      const dt = state.last ? Math.min(now - state.last, 1000) / 1000 : 0
      state.last = now
      if (now < state.holdUntil) {
        state.frame = requestAnimationFrame(tick)
        return
      }
      const done = state.released
      const rate = Math.max(PACE, (text.length - state.pos) / (streaming ? CATCH_UP : DRAIN))
      state.pos = Math.min(text.length, Math.max(state.pos, done) + rate * dt)
      // Never stop on whitespace, so a blank line arrives whole.
      let end = text.slice(0, wordEnd(text, Math.floor(state.pos), !streaming)).trimEnd().length
      const brk = end > done ? text.slice(done, end).search(BLOCK_BREAK) : -1
      if (brk > 0) {
        end = done + brk // finish this block first; the hold comes on the next frame
      } else if (brk === 0 && done > 0 && state.heldAt !== done) {
        state.heldAt = done
        state.holdUntil = now + duration.base + duration.fast // the tail's ease-out fully lands
        setSettling(true)
        state.frame = requestAnimationFrame(tick)
        return
      }
      if (end > done) {
        state.released = end
        setSettling(false)
        setShown(end)
      }
      if (!streaming && state.released >= text.length) {
        state.frame = 0
        return
      }
      state.frame = requestAnimationFrame(tick)
    })
  }, [streaming, live, text.length])
  React.useEffect(() => {
    const state = loop.current
    return () => {
      cancelAnimationFrame(state.frame)
      state.frame = 0
    }
  }, [])

  const drained = !streaming && shown >= text.length
  // Off one beat after everything has been let out, once the tail has dried.
  React.useEffect(() => {
    if (!drained || !live) return
    const id = setTimeout(() => setLive(false), duration.base)
    return () => clearTimeout(id)
  }, [drained, live])

  return { text: text.slice(0, shown), live, settle: settling || drained }
}

/**
 * The lighter tail: each word span under `ref` (matched by `selector`) takes its ink from its
 * distance to the leading edge. A new word gets its value before it paints, so nothing fades in;
 * it only darkens as it ages. Off under reduced motion.
 */
export function useInkTail(
  ref: React.RefObject<HTMLElement | null>,
  selector: string,
  { active, settle, text }: { active: boolean; settle: boolean; text: string },
) {
  React.useLayoutEffect(() => {
    const root = ref.current
    if (!root || !active) return
    const words = root.querySelectorAll<HTMLElement>(selector)
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    words.forEach((word, i) => {
      const ink = settle || still ? 1 : (TAIL[words.length - 1 - i] ?? 1)
      word.style.transition = word.style.opacity ? "opacity var(--duration-base) var(--ease-out)" : "none"
      word.style.opacity = String(ink)
    })
  }, [ref, selector, active, settle, text])
}

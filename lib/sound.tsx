"use client"

import * as React from "react"

export type SoundFamily =
  | "actions"
  | "feedback"
  | "navigation"
  | "notifications"
  | "selection"
  | "movement"
  | "progress"
  | "system"

export interface ToneOptions {
  freq: number
  to?: number
  wave?: OscillatorType
  at?: number
  attack?: number
  decay: number
  gain?: number
  detune?: number
  pan?: number
}

export interface NoiseOptions {
  filter?: BiquadFilterType
  freq: number
  to?: number
  q?: number
  at?: number
  attack?: number
  decay: number
  gain?: number
  pan?: number
}

export interface ThockOptions {
  pitch?: number
  bright?: number
  at?: number
  gain?: number
  length?: number
  pan?: number
}

export interface Synth {
  tone: (options: ToneOptions) => void
  noise: (options: NoiseOptions) => void
  thock: (options?: ThockOptions) => void
  pop: (options?: PopOptions) => void
}

export interface PopOptions {
  pitch?: number
  at?: number
  gain?: number
  length?: number
  pan?: number
}

export interface SoundRecipe {
  family: SoundFamily
  play: (synth: Synth) => void
}

export function defineSound(family: SoundFamily, play: (synth: Synth) => void): SoundRecipe {
  return { family, play }
}

let context: AudioContext | null = null
let noiseBuffer: AudioBuffer | null = null
const lastPlayed = new WeakMap<SoundRecipe, number>()

function audio() {
  if (typeof window === "undefined") return null
  if (!context) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    context = new Ctor({ latencyHint: "interactive" })
  }
  if (context.state === "suspended") void context.resume()
  return context
}

function whiteNoise(ctx: BaseAudioContext) {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) return noiseBuffer
  const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  noiseBuffer = buffer
  return buffer
}

function envelope(ctx: BaseAudioContext, start: number, attack: number, decay: number, peak: number) {
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, start)
  g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), start + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, start + attack + decay)
  return g
}

function output(ctx: BaseAudioContext, node: AudioNode, destination: AudioNode, pan = 0) {
  if (pan && "createStereoPanner" in ctx) {
    const p = ctx.createStereoPanner()
    p.pan.value = pan
    node.connect(p).connect(destination)
  } else {
    node.connect(destination)
  }
}

function synthFor(ctx: BaseAudioContext, destination: AudioNode, t0: number): Synth {
  const synth: Synth = {
    thock({ pitch = 220, bright = 2600, at = 0, gain = 1, length = 1, pan } = {}) {
      synth.noise({ filter: "bandpass", freq: bright, q: 1.6, at, attack: 0.0008, decay: 0.009 * length, gain: 0.42 * gain, pan })
      synth.noise({ filter: "lowpass", freq: bright * 0.45, at, attack: 0.0008, decay: 0.022 * length, gain: 0.18 * gain, pan })
      synth.tone({ freq: pitch * 1.9, to: pitch, wave: "sine", at, attack: 0.001, decay: 0.05 * length, gain: 0.34 * gain, pan })
      synth.tone({ freq: pitch * 3.1, to: pitch * 2.2, wave: "triangle", at, attack: 0.0008, decay: 0.016 * length, gain: 0.06 * gain, pan })
    },
    pop({ pitch = 600, at = 0, gain = 1, length = 1, pan } = {}) {
      synth.tone({ freq: pitch * 0.45, to: pitch * 1.6, wave: "sine", at, attack: 0.001, decay: 0.045 * length, gain: 0.32 * gain, pan })
      synth.tone({ freq: pitch * 0.9, to: pitch * 3, wave: "sine", at, attack: 0.001, decay: 0.018 * length, gain: 0.07 * gain, pan })
      synth.noise({ filter: "bandpass", freq: pitch * 4, q: 2, at, attack: 0.0006, decay: 0.006, gain: 0.12 * gain, pan })
    },
    tone({ freq, to, wave = "sine", at = 0, attack = 0.002, decay, gain = 0.2, detune = 0, pan }) {
      const start = t0 + at
      const end = start + attack + decay
      const osc = ctx.createOscillator()
      osc.type = wave
      osc.detune.value = detune
      osc.frequency.setValueAtTime(freq, start)
      if (to) osc.frequency.exponentialRampToValueAtTime(to, end)
      const g = envelope(ctx, start, attack, decay, gain)
      osc.connect(g)
      output(ctx, g, destination, pan)
      osc.start(start)
      osc.stop(end + 0.02)
    },
    noise({ filter = "bandpass", freq, to, q = 1, at = 0, attack = 0.002, decay, gain = 0.2, pan }) {
      const start = t0 + at
      const end = start + attack + decay
      const src = ctx.createBufferSource()
      src.buffer = whiteNoise(ctx)
      src.loop = true
      const f = ctx.createBiquadFilter()
      f.type = filter
      f.Q.value = q
      f.frequency.setValueAtTime(freq, start)
      if (to) f.frequency.exponentialRampToValueAtTime(to, end)
      const g = envelope(ctx, start, attack, decay, gain)
      src.connect(f).connect(g)
      output(ctx, g, destination, pan)
      src.start(start, Math.random() * 0.5)
      src.stop(end + 0.02)
    },
  }
  return synth
}

function master(ctx: BaseAudioContext, volume: number) {
  const g = ctx.createGain()
  g.gain.value = volume
  const limiter = ctx.createDynamicsCompressor()
  limiter.threshold.value = -6
  limiter.knee.value = 6
  limiter.ratio.value = 12
  limiter.attack.value = 0.002
  limiter.release.value = 0.1
  g.connect(limiter).connect(ctx.destination)
  return g
}

export function playSound(recipe: SoundRecipe, volume = 0.6) {
  try {
    const ctx = audio()
    if (!ctx || volume <= 0) return
    const now = ctx.currentTime
    if (now - (lastPlayed.get(recipe) ?? -1) < 0.04) return
    lastPlayed.set(recipe, now)
    recipe.play(synthFor(ctx, master(ctx, volume), now + 0.005))
  } catch {}
}

export async function renderSound(recipe: SoundRecipe, seconds = 1.5, volume = 0.6) {
  const rate = 48000
  const ctx = new OfflineAudioContext(1, Math.ceil(rate * seconds), rate)
  recipe.play(synthFor(ctx, master(ctx, volume), 0.005))
  return ctx.startRendering()
}

export function toWav(buffer: AudioBuffer) {
  const data = buffer.getChannelData(0)
  let last = data.length - 1
  while (last > 0 && Math.abs(data[last]) < 0.0005) last--
  const length = last + 1
  const view = new DataView(new ArrayBuffer(44 + length * 2))
  const text = (offset: number, s: string) => [...s].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)))
  text(0, "RIFF")
  view.setUint32(4, 36 + length * 2, true)
  text(8, "WAVE")
  text(12, "fmt ")
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, buffer.sampleRate, true)
  view.setUint32(28, buffer.sampleRate * 2, true)
  view.setUint16(32, 2, true)
  view.setUint16(34, 16, true)
  text(36, "data")
  view.setUint32(40, length * 2, true)
  for (let i = 0; i < length; i++) {
    const s = Math.max(-1, Math.min(1, data[i]))
    view.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true)
  }
  return new Blob([view], { type: "audio/wav" })
}

export const sounds = {
  tap: defineSound("actions", (s) => {
    s.thock({ pitch: 210, bright: 2400 })
  }),
  pop: defineSound("actions", (s) => {
    s.pop({ pitch: 620 })
  }),
  copy: defineSound("actions", (s) => {
    s.thock({ pitch: 300, bright: 3400, gain: 0.85, length: 0.8 })
  }),
  success: defineSound("feedback", (s) => {
    s.thock({ pitch: 260, bright: 2800, gain: 0.8 })
    s.tone({ freq: 1568, wave: "sine", decay: 0.07, gain: 0.06 })
  }),
  error: defineSound("feedback", (s) => {
    s.thock({ pitch: 125, bright: 1300, length: 1.4 })
    s.tone({ freq: 160, to: 130, wave: "triangle", decay: 0.06, gain: 0.08 })
  }),
  warning: defineSound("feedback", (s) => {
    s.thock({ pitch: 190, bright: 2000, length: 1.1 })
    s.tone({ freq: 740, wave: "triangle", decay: 0.05, gain: 0.04 })
  }),
  forward: defineSound("navigation", (s) => {
    s.noise({ filter: "bandpass", freq: 1800, to: 4200, q: 1.2, attack: 0.001, decay: 0.03, gain: 0.07, pan: 0.25 })
    s.thock({ pitch: 280, bright: 3000, gain: 0.8, pan: 0.25 })
  }),
  back: defineSound("navigation", (s) => {
    s.noise({ filter: "bandpass", freq: 4200, to: 1800, q: 1.2, attack: 0.001, decay: 0.03, gain: 0.07, pan: -0.25 })
    s.thock({ pitch: 230, bright: 2600, gain: 0.8, pan: -0.25 })
  }),
  notify: defineSound("notifications", (s) => {
    s.pop({ pitch: 900, length: 1.2 })
  }),
  toggleOn: defineSound("selection", (s) => {
    s.thock({ pitch: 340, bright: 3600, gain: 0.85, length: 0.8 })
  }),
  toggleOff: defineSound("selection", (s) => {
    s.thock({ pitch: 240, bright: 2400, gain: 0.85, length: 0.8 })
  }),
  pickUp: defineSound("movement", (s) => {
    s.thock({ pitch: 300, bright: 3200, gain: 0.55, length: 0.7 })
    s.noise({ filter: "lowpass", freq: 900, to: 2600, attack: 0.001, decay: 0.03, gain: 0.06 })
  }),
  drop: defineSound("movement", (s) => {
    s.thock({ pitch: 115, bright: 1400, gain: 1.15, length: 1.3 })
  }),
} satisfies Record<string, SoundRecipe>

export type SoundName = keyof typeof sounds

interface SoundContextValue {
  enabled: boolean
  volume: number
  library: Record<string, SoundRecipe>
}

const SoundContext = React.createContext<SoundContextValue | null>(null)

export interface SoundProviderProps {
  enabled?: boolean
  volume?: number
  library?: Record<string, SoundRecipe>
  children: React.ReactNode
}

export function SoundProvider({ enabled = true, volume = 0.6, library, children }: SoundProviderProps) {
  const value = React.useMemo(
    () => ({ enabled, volume, library: { ...sounds, ...library } }),
    [enabled, volume, library],
  )
  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>
}

export function useSound(sound: SoundName | (string & {}) | SoundRecipe) {
  const ctx = React.useContext(SoundContext)
  return React.useCallback(() => {
    if (!ctx?.enabled) return
    const recipe = typeof sound === "string" ? ctx.library[sound] : sound
    if (recipe) playSound(recipe, ctx.volume)
  }, [ctx, sound])
}

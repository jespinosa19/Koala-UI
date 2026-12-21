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
  drop?: number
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
  droplet: (options?: DropletOptions) => void
  bell: (options: BellOptions) => void
  clink: (options?: ClinkOptions) => void
}

export interface ClinkOptions {
  pitch?: number
  at?: number
  gain?: number
  length?: number
  pan?: number
}

export interface DropletOptions {
  pitch?: number
  at?: number
  gain?: number
  length?: number
  pan?: number
}

export interface BellOptions {
  freq: number
  at?: number
  gain?: number
  length?: number
  bright?: number
  pan?: number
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
  space?: number
}

export function defineSound(
  family: SoundFamily,
  play: (synth: Synth) => void,
  options: { space?: number } = {},
): SoundRecipe {
  return { family, play, space: options.space }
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

function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

function whiteNoise(ctx: BaseAudioContext) {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) return noiseBuffer
  const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  const next = seeded(11)
  for (let i = 0; i < data.length; i++) data[i] = next() * 2 - 1
  noiseBuffer = buffer
  return buffer
}

function repeatGain(since: number) {
  const t = Math.min(1, Math.max(0, (since - 0.075) / 0.48))
  return 0.42 + 0.58 * t * t * (3 - 2 * t)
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
  let voices = 0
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
    droplet({ pitch = 700, at = 0, gain = 1, length = 1, pan } = {}) {
      synth.tone({ freq: pitch, to: pitch * 2.4, wave: "sine", at, attack: 0.0015, decay: 0.032 * length, gain: 0.42 * gain, pan })
      synth.tone({ freq: pitch * 1.5, to: pitch * 3.2, wave: "sine", at, attack: 0.001, decay: 0.012 * length, gain: 0.05 * gain, pan })
      synth.noise({ filter: "highpass", freq: pitch * 5, q: 0.7, at, attack: 0.0005, decay: 0.004, gain: 0.05 * gain, pan })
    },
    bell({ freq, at = 0, gain = 1, length = 1, bright = 1, pan }) {
      synth.tone({ freq, wave: "sine", at, attack: 0.003, decay: 0.34 * length, gain: 0.22 * gain, drop: 0.008, pan })
      synth.tone({ freq: freq * 1.007, wave: "sine", at, attack: 0.003, decay: 0.3 * length, gain: 0.08 * gain, drop: 0.008, pan })
      synth.tone({ freq: freq * 2, wave: "sine", at, attack: 0.002, decay: 0.12 * length, gain: 0.055 * gain * bright, drop: 0.008, pan })
      synth.tone({ freq: freq * 3.93, wave: "sine", at, attack: 0.001, decay: 0.045 * length, gain: 0.04 * gain * bright, drop: 0.008, pan })
      synth.noise({ filter: "bandpass", freq: Math.min(freq * 6, 9000), q: 1.4, at, attack: 0.0006, decay: 0.005, gain: 0.03 * gain * bright, pan })
    },
    clink({ pitch = 2200, at = 0, gain = 1, length = 1, pan } = {}) {
      const partials: [number, number, number][] = [
        [1, 0.2, 0.09],
        [2.76, 0.12, 0.05],
        [5.4, 0.06, 0.025],
        [8.93, 0.03, 0.012],
      ]
      for (const [ratio, level, decay] of partials) {
        synth.tone({ freq: Math.min(pitch * ratio, 16000), wave: "sine", at, attack: 0.0006, decay: decay * length, gain: level * gain, drop: 0.012, pan })
      }
      synth.noise({ filter: "highpass", freq: 6000, q: 0.7, at, attack: 0.0004, decay: 0.003, gain: 0.08 * gain, pan })
    },
    tone({ freq, to, wave = "sine", at = 0, attack = 0.002, decay, gain = 0.2, detune = 0, drop = 0, pan }) {
      const start = t0 + at
      const end = start + attack + decay
      const osc = ctx.createOscillator()
      osc.type = wave
      osc.detune.value = detune
      if (drop) {
        osc.frequency.setValueAtTime(freq * (1 + drop), start)
        osc.frequency.exponentialRampToValueAtTime(freq, start + 0.012)
      } else {
        osc.frequency.setValueAtTime(freq, start)
      }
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
      src.start(start, ((voices++ * 0.1373) % 1) * 0.5)
      src.stop(end + 0.02)
    },
  }
  return synth
}

const curves = new Map<number, Float32Array<ArrayBuffer>>()

function softClip(drive: number) {
  const cached = curves.get(drive)
  if (cached) return cached
  const curve = new Float32Array(1024)
  for (let i = 0; i < curve.length; i++) {
    const x = (i / (curve.length - 1)) * 2 - 1
    curve[i] = Math.tanh(x * drive) / drive
  }
  curves.set(drive, curve)
  return curve
}

function filter(ctx: BaseAudioContext, type: BiquadFilterType, frequency: number, gain = 0, q = 0.7) {
  const f = ctx.createBiquadFilter()
  f.type = type
  f.frequency.value = frequency
  f.gain.value = gain
  f.Q.value = q
  return f
}

function master(ctx: BaseAudioContext, volume: number) {
  const input = ctx.createGain()
  input.gain.value = volume
  const color = ctx.createWaveShaper()
  color.curve = softClip(1.5)
  color.oversample = "2x"
  input
    .connect(filter(ctx, "lowshelf", 240, 2.5))
    .connect(filter(ctx, "highshelf", 6000, -5))
    .connect(filter(ctx, "lowpass", 12000, 0, 0.5))
    .connect(color)
  const mix = ctx.createGain()
  mix.gain.value = 0.92
  color.connect(mix)
  for (const [delay, pan, level] of [
    [0.009, 0.6, 0.14],
    [0.017, -0.6, 0.11],
  ]) {
    const echo = ctx.createDelay(0.05)
    echo.delayTime.value = delay
    const g = ctx.createGain()
    g.gain.value = level
    color.connect(echo).connect(filter(ctx, "lowpass", 3800)).connect(g)
    output(ctx, g, mix, pan)
  }
  const limiter = ctx.createDynamicsCompressor()
  limiter.threshold.value = -6
  limiter.knee.value = 6
  limiter.ratio.value = 12
  limiter.attack.value = 0.002
  limiter.release.value = 0.1
  mix.connect(limiter).connect(ctx.destination)
  return input
}

const rooms = new WeakMap<BaseAudioContext, AudioBuffer>()

function room(ctx: BaseAudioContext) {
  const cached = rooms.get(ctx)
  if (cached) return cached
  const length = Math.floor(ctx.sampleRate * 0.7)
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch)
    const next = seeded(29 + ch * 7)
    let smooth = 0
    for (let i = 0; i < length; i++) {
      const t = i / ctx.sampleRate
      smooth += (next() * 2 - 1 - smooth) * 0.35
      data[i] = smooth * Math.exp(-t * 7) * (t < 0.012 ? t / 0.012 : 1)
    }
  }
  rooms.set(ctx, buffer)
  return buffer
}

function bus(ctx: BaseAudioContext, recipe: SoundRecipe, volume: number) {
  const out = master(ctx, volume)
  if (!recipe.space) return out
  const input = ctx.createGain()
  const verb = ctx.createConvolver()
  verb.buffer = room(ctx)
  const wet = ctx.createGain()
  wet.gain.value = recipe.space
  input.connect(out)
  input.connect(filter(ctx, "lowpass", 3400)).connect(verb).connect(wet).connect(out)
  return input
}

export function playSound(recipe: SoundRecipe, volume = 0.6) {
  try {
    const ctx = audio()
    if (!ctx || volume <= 0) return
    const now = ctx.currentTime
    const since = now - (lastPlayed.get(recipe) ?? -Infinity)
    if (since < 0.04) return
    lastPlayed.set(recipe, now)
    recipe.play(synthFor(ctx, bus(ctx, recipe, volume * repeatGain(since)), now + 0.005))
  } catch {}
}

export async function renderSound(recipe: SoundRecipe, seconds = 1.5, volume = 0.6) {
  const rate = 48000
  const ctx = new OfflineAudioContext(1, Math.ceil(rate * seconds), rate)
  recipe.play(synthFor(ctx, bus(ctx, recipe, volume), 0.005))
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
  tap: defineSound(
    "actions",
    (s) => {
      s.thock({ pitch: 210, bright: 2400, gain: 0.85 })
      s.bell({ freq: 1046.5, gain: 0.25, length: 0.25, bright: 0.6 })
    },
    { space: 0.08 },
  ),
  pop: defineSound(
    "actions",
    (s) => {
      s.pop({ pitch: 620 })
      s.bell({ freq: 1174.66, gain: 0.25, length: 0.3 })
    },
    { space: 0.1 },
  ),
  copy: defineSound(
    "actions",
    (s) => {
      s.thock({ pitch: 300, bright: 3400, gain: 0.75, length: 0.8 })
      s.bell({ freq: 1318.51, gain: 0.3, length: 0.3 })
    },
    { space: 0.08 },
  ),
  success: defineSound(
    "feedback",
    (s) => {
      s.thock({ pitch: 280, bright: 3200, gain: 0.6, length: 0.7 })
      s.bell({ freq: 783.99, at: 0.02, gain: 0.6, length: 0.4 })
      s.bell({ freq: 1318.51, at: 0.085, gain: 0.75, length: 1, bright: 1.3 })
    },
    { space: 0.2 },
  ),
  error: defineSound(
    "feedback",
    (s) => {
      s.thock({ pitch: 125, bright: 1300, gain: 0.8, length: 1.3 })
      s.bell({ freq: 493.88, at: 0.02, gain: 0.6, length: 0.35, bright: 0.5 })
      s.bell({ freq: 466.16, at: 0.1, gain: 0.7, length: 0.6, bright: 0.4 })
    },
    { space: 0.14 },
  ),
  warning: defineSound(
    "feedback",
    (s) => {
      s.thock({ pitch: 190, bright: 2000, gain: 0.7, length: 1 })
      s.bell({ freq: 880, at: 0.02, gain: 0.55, length: 0.3, bright: 0.8 })
      s.bell({ freq: 880, at: 0.11, gain: 0.6, length: 0.5, bright: 0.8 })
    },
    { space: 0.16 },
  ),
  forward: defineSound(
    "navigation",
    (s) => {
      s.noise({ filter: "bandpass", freq: 1800, to: 4200, q: 1.2, attack: 0.001, decay: 0.03, gain: 0.07, pan: 0.25 })
      s.thock({ pitch: 280, bright: 3000, gain: 0.7, pan: 0.25 })
      s.bell({ freq: 1046.5, gain: 0.25, length: 0.25, pan: 0.25 })
    },
    { space: 0.08 },
  ),
  back: defineSound(
    "navigation",
    (s) => {
      s.noise({ filter: "bandpass", freq: 4200, to: 1800, q: 1.2, attack: 0.001, decay: 0.03, gain: 0.07, pan: -0.25 })
      s.thock({ pitch: 230, bright: 2600, gain: 0.7, pan: -0.25 })
      s.bell({ freq: 783.99, gain: 0.25, length: 0.25, bright: 0.7, pan: -0.25 })
    },
    { space: 0.08 },
  ),
  notify: defineSound(
    "notifications",
    (s) => {
      s.pop({ pitch: 900, gain: 0.8 })
      s.bell({ freq: 1318.51, at: 0.02, gain: 0.6, length: 0.35 })
      s.bell({ freq: 1046.5, at: 0.09, gain: 0.75, length: 0.9 })
    },
    { space: 0.2 },
  ),
  toggleOn: defineSound(
    "selection",
    (s) => {
      s.thock({ pitch: 340, bright: 3600, gain: 0.75, length: 0.8 })
      s.bell({ freq: 1174.66, gain: 0.3, length: 0.3, bright: 1.1 })
    },
    { space: 0.08 },
  ),
  toggleOff: defineSound(
    "selection",
    (s) => {
      s.thock({ pitch: 240, bright: 2400, gain: 0.75, length: 0.8 })
      s.bell({ freq: 783.99, gain: 0.28, length: 0.25, bright: 0.5 })
    },
    { space: 0.06 },
  ),
  pickUp: defineSound(
    "movement",
    (s) => {
      s.thock({ pitch: 300, bright: 3200, gain: 0.5, length: 0.7 })
      s.noise({ filter: "lowpass", freq: 900, to: 2600, attack: 0.001, decay: 0.03, gain: 0.06 })
      s.bell({ freq: 1318.51, gain: 0.22, length: 0.25 })
    },
    { space: 0.08 },
  ),
  drop: defineSound(
    "movement",
    (s) => {
      s.thock({ pitch: 115, bright: 1400, gain: 1, length: 1.3 })
      s.bell({ freq: 523.25, gain: 0.3, length: 0.3, bright: 0.5 })
    },
    { space: 0.08 },
  ),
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

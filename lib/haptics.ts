export type Haptic = "tick" | "edge"

const pulses: Record<Haptic, number> = { tick: 8, edge: 16 }

export function haptic(kind: Haptic = "tick") {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return
  if (navigator.userActivation?.hasBeenActive === false) return
  navigator.vibrate(pulses[kind])
}

const segmenter =
  typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null

const SUFFIX = /^(jr|sr|ii|iii|iv|phd|md)\.?$/i

export function firstGraphemes(text: string, count: number) {
  if (!segmenter) return Array.from(text).slice(0, count).join("")
  let out = ""
  let taken = 0
  for (const { segment } of segmenter.segment(text)) {
    if (taken++ >= count) break
    out += segment
  }
  return out
}

/**
 * Initials for an avatar or a cursor chip: the first grapheme of the first and last word, upper-cased,
 * skipping name suffixes (Jr., III). Cuts by grapheme, never by UTF-16 unit, so an emoji or an accented
 * letter stays whole. `max` 1 keeps only the first word's initial.
 */
export function initials(name: string, max: 1 | 2 = 2) {
  const words = name.trim().split(/\s+/).filter((word) => word && !SUFFIX.test(word))
  if (words.length === 0) return ""
  const first = firstGraphemes(words[0], 1)
  const last = max === 2 && words.length > 1 ? firstGraphemes(words[words.length - 1], 1) : ""
  return (first + last).toLocaleUpperCase()
}

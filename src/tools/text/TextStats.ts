export type Stats = {
  words: number
  characters: number
  charactersNoSpaces: number
  sentences: number
  paragraphs: number
  lines: number
  readingTime: string
  speakingTime: string
}

export function analyse(text: string): Stats {
  const trimmed = text.trim()
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : []
  const wordCount = words.length
  const sentences = trimmed ? (trimmed.match(/[^.!?…]+[.!?…]+|[^.!?…]+$/g) ?? []).length : 0
  const paragraphs = trimmed ? trimmed.split(/\n{2,}/).filter((p) => p.trim()).length : 0
  const lines = text ? text.split(/\n/).length : 0
  const readingMinutes = wordCount / 220
  const speakingMinutes = wordCount / 130
  const fmt = (mins: number) => {
    if (mins < 1) return `${Math.max(1, Math.round(mins * 60))} sec`
    if (mins < 60) return `${Math.round(mins)} min`
    return `${Math.floor(mins / 60)} hr ${Math.round(mins % 60)} min`
  }
  return {
    words: wordCount,
    characters: text.length,
    charactersNoSpaces: text.replace(/\s/g, '').length,
    sentences,
    paragraphs,
    lines,
    readingTime: fmt(readingMinutes),
    speakingTime: fmt(speakingMinutes),
  }
}

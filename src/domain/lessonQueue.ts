export const MAX_RETRIES = 2

export interface QueueEntry {
  index: number
  retry: boolean
}

export interface LessonRun {
  count: number
  entries: QueueEntry[]
  position: number
  attempts: number[]
  firstTry: (boolean | null)[]
  finished: boolean[]
  /** Soal di bagian tanpa bantuan (di akhir sesi). */
  bare: boolean[]
}

export function createRun(count: number, bare: boolean[] = []): LessonRun {
  return {
    count,
    entries: Array.from({ length: count }, (_, index) => ({ index, retry: false })),
    position: 0,
    attempts: Array(count).fill(0),
    firstTry: Array(count).fill(null),
    finished: Array(count).fill(false),
    bare: Array.from({ length: count }, (_, index) => bare[index] === true),
  }
}

export function currentEntry(run: LessonRun): QueueEntry | null {
  return run.entries[run.position] ?? null
}

export function recordAnswer(run: LessonRun, correct: boolean, repeatable = true): LessonRun {
  const entry = currentEntry(run)
  if (!entry) return run
  const { index } = entry
  const attempts = [...run.attempts]
  attempts[index] = (attempts[index] ?? 0) + 1
  const firstTry = [...run.firstTry]
  if (firstTry[index] === null) firstTry[index] = correct
  const finished = [...run.finished]
  const entries = [...run.entries]
  const retry = !correct && repeatable && (attempts[index] ?? 0) <= MAX_RETRIES
  if (retry) {
    // Soal biasa diulang sebelum bagian tanpa bantuan dimulai, supaya bagian itu tetap utuh di akhir.
    const bareAt = run.bare[index]
      ? -1
      : entries.findIndex((item, at) => at > run.position && run.bare[item.index])
    if (bareAt === -1) entries.push({ index, retry: true })
    else entries.splice(bareAt, 0, { index, retry: true })
  } else finished[index] = true
  return { ...run, entries, attempts, firstTry, finished, position: run.position + 1 }
}

export function isRunDone(run: LessonRun): boolean {
  return run.position >= run.entries.length
}

export function runProgress(run: LessonRun): number {
  if (run.count === 0) return 1
  return run.finished.filter(Boolean).length / run.count
}

export function runAccuracy(run: LessonRun): number {
  if (run.count === 0) return 1
  return run.firstTry.filter((value) => value === true).length / run.count
}

export function isFirstRetry(run: LessonRun): boolean {
  const entry = currentEntry(run)
  if (!entry?.retry) return false
  return !run.entries.slice(0, run.position).some((item) => item.retry)
}

export function retryCount(run: LessonRun): number {
  return run.entries.slice(run.position).filter((item) => item.retry).length
}

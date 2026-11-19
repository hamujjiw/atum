import type { Question } from '@/domain/content'

const sources = import.meta.glob<unknown>(
  [
    '../../../content/units/*.json',
    '../../../content/exams/*.json',
    '../../../content/placement.json',
  ],
  { eager: true, import: 'default' },
)
const chats = import.meta.glob<{ chats: { unit: string; turns: Question[] }[] }>(
  '../../../content/chats.json',
  { eager: true, import: 'default' },
)

export const SWEPT = new Set(['L01', 'L02', 'L03', 'L04', 'L05', 'L06', 'L09', 'L10'])

export type Entry = { key: string; question: Question; chat?: boolean }

export function collect(): Entry[] {
  const out: Entry[] = []
  const walk = (value: unknown, where: string) => {
    if (Array.isArray(value))
      return value.forEach((entry, index) => walk(entry, `${where}/${index}`))
    if (!value || typeof value !== 'object') return
    const record = value as Record<string, unknown>
    if (typeof record.type === 'string' && SWEPT.has(record.type) && typeof record.id === 'string')
      out.push({ key: `${where} ${record.id}`, question: record as unknown as Question })
    for (const [field, entry] of Object.entries(record)) walk(entry, `${where}.${field}`)
  }
  for (const [path, json] of Object.entries(sources)) walk(json, path.split('/content/')[1] ?? path)
  for (const json of Object.values(chats))
    for (const chat of json.chats)
      chat.turns.forEach((turn, index) => {
        if ('choices' in turn)
          out.push({
            key: `chats.json ${chat.unit} ${turn.id}#${index}`,
            question: turn,
            chat: true,
          })
      })
  return out
}

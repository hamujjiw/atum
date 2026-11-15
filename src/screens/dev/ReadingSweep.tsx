import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { ChoiceExercise } from '@/components/exercises/ChoiceExercise'
import { FeedbackAnswer } from '@/components/player/FeedbackAnswer'
import { HintText } from '@/components/exercises/HintText'
import { MatchExercise } from '@/components/exercises/MatchExercise'
import { OrderExercise } from '@/components/exercises/OrderExercise'
import playerStyles from '@/components/player/Player.module.css'
import { ChoiceButton } from '@/components/ui'
import type { ChoiceQuestion, MatchQuestion, OrderQuestion, Question } from '@/domain/content'
import { AidContext, FULL_AID } from '@/hooks/useReadingAid'
import { cx } from '@/lib/cx'
import chatStyles from '@/screens/chat/Chat.module.css'

/**
 * Halaman uji (hanya `npm run dev`): setiap soal pilihan, pasangkan, dan susun kalimat dari seluruh konten, plus
 * jawaban di lembar umpan balik dan pilihan obrolan, dirender di komponen aslinya. Dipakai
 * `tests/e2e/reading-fit.spec.ts` untuk memastikan tidak ada teks yang keluar dari kartunya.
 * Parameter: `part` dan `of` (potongan daftar), `q` dan `type` (soal pertama berjenis itu yang memuat teks
 * ini, untuk tangkapan layar), `romaji=0` untuk romaji mati.
 */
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

const SWEPT = new Set(['L01', 'L02', 'L03', 'L04', 'L05', 'L06', 'L09', 'L10'])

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

const isJapanese = (text: string) => /[぀-ヿ一-龯]/.test(text)
const noop = () => undefined

function answerOf(question: Question): string | undefined {
  if (question.type === 'L06') return question.tokens.join('')
  if ('answer' in question && typeof question.answer === 'string') return question.answer
  return undefined
}

function Sample({ entry }: { entry: Entry }) {
  const { question } = entry
  const answer = answerOf(question)
  return (
    <section data-q={entry.key} className={playerStyles.body}>
      {entry.chat && 'choices' in question ? (
        <div className={chatStyles.choices}>
          {question.choices.map((choice) => (
            <ChoiceButton key={choice} lang="ja" state="idle" className={chatStyles.choice}>
              <HintText text={choice} hints={false} size={20} />
            </ChoiceButton>
          ))}
        </div>
      ) : question.type === 'L05' ? (
        <MatchExercise question={question as MatchQuestion} onDone={noop} />
      ) : question.type === 'L06' ? (
        <OrderExercise
          question={question as OrderQuestion}
          checked={false}
          picked={[]}
          onChange={noop}
          autoAudio={false}
        />
      ) : (
        <ChoiceExercise
          question={question as ChoiceQuestion}
          checked={false}
          selected={null}
          onSelect={noop}
          autoAudio={false}
        />
      )}
      {answer && isJapanese(answer) && (
        <div className={cx(playerStyles.bad)} data-feedback data-fit-box>
          <div className={playerStyles.fbAnswer}>
            <FeedbackAnswer text={answer} />
          </div>
        </div>
      )}
    </section>
  )
}

export function ReadingSweep() {
  const [params] = useSearchParams()
  const all = useMemo(() => collect(), [])
  const of = Number(params.get('of') ?? 1)
  const part = Number(params.get('part') ?? 0)
  const size = Math.ceil(all.length / of)
  const filter = params.get('q')
  const shown = filter
    ? all
        .filter(
          (entry) =>
            entry.question.type === (params.get('type') ?? entry.question.type) &&
            !entry.chat &&
            JSON.stringify(entry.question).includes(filter),
        )
        .slice(0, 1)
    : all.slice(part * size, (part + 1) * size)
  const romaji = params.get('romaji') !== '0'
  return (
    <AidContext value={{ ...FULL_AID, romaji }}>
      <main data-total={all.length} style={{ maxWidth: 480, margin: '0 auto' }}>
        {shown.map((entry) => (
          <Sample key={entry.key} entry={entry} />
        ))}
      </main>
    </AidContext>
  )
}

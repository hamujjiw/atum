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
import { collect, type Entry } from './sweepData'
import { isCapitalWord, letterCount, sizeByCount } from '@/domain/layoutScale'
import { useChoiceSizes } from '@/hooks/useLayoutScale'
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
const isJapanese = (text: string) => /[぀-ヿ一-龯]/.test(text)
const noop = () => undefined

function answerOf(question: Question): string | undefined {
  if (question.type === 'L06') return question.tokens.join('')
  if ('answer' in question && typeof question.answer === 'string') return question.answer
  return undefined
}

function ChatChoices({ choices }: { choices: string[] }) {
  const sizeOf = useChoiceSizes('list', choices)
  return choices.map((choice) => (
    <ChoiceButton key={choice} lang="ja" state="idle" className={chatStyles.choice}>
      <HintText text={choice} hints={false} size={sizeOf(choice)} />
    </ChoiceButton>
  ))
}

function Sample({ entry, filled }: { entry: Entry; filled: boolean }) {
  const { question } = entry
  const answer = answerOf(question)
  return (
    <section data-q={entry.key} className={playerStyles.body}>
      {entry.chat && 'choices' in question ? (
        <div className={chatStyles.choices}>
          <ChatChoices choices={question.choices} />
        </div>
      ) : question.type === 'L05' ? (
        <MatchExercise question={question as MatchQuestion} onDone={noop} />
      ) : question.type === 'L06' ? (
        <OrderExercise
          question={question as OrderQuestion}
          checked={false}
          picked={
            filled
              ? Array.from(
                  {
                    length: Math.min(
                      9,
                      (question as OrderQuestion).tokens.length +
                        ((question as OrderQuestion).distractors?.length ?? 0),
                    ),
                  },
                  (_, index) => index,
                )
              : []
          }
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

if (typeof window !== 'undefined') {
  const w = window as unknown as { __capital: typeof isCapitalWord; __fit: unknown }
  w.__capital = isCapitalWord
  w.__fit = { count: letterCount, size: sizeByCount }
}

export function ReadingSweep() {
  const [params] = useSearchParams()
  const only = params.get('only')
  const all = useMemo(
    () => collect().filter((entry) => !only || entry.question.type === only),
    [only],
  )
  const filled = params.get('picked') === '1'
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
      <main
        data-total={all.length}
        style={{ maxWidth: window.innerWidth >= 1024 ? 516 : 480, margin: '0 auto' }}
      >
        {shown.map((entry) => (
          <Sample key={entry.key} entry={entry} filled={filled} />
        ))}
      </main>
    </AidContext>
  )
}

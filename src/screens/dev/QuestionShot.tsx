import { useMemo, type CSSProperties } from 'react'
import { useSearchParams } from 'react-router'
import { ChoiceExercise } from '@/components/exercises/ChoiceExercise'
import { MatchExercise } from '@/components/exercises/MatchExercise'
import { OrderExercise } from '@/components/exercises/OrderExercise'
import { TypeExercise } from '@/components/exercises/TypeExercise'
import { SpeakerMood } from '@/components/exercises/speakerMood'
import { FeedbackAnswer } from '@/components/player/FeedbackAnswer'
import { FeedbackPanel } from '@/components/player/FeedbackPanel'
import playerStyles from '@/components/player/Player.module.css'
import { Button, IconButton, Jp, ProgressBar } from '@/components/ui'
import { mixedParts } from '@/domain/exerciseAudio'
import { readingWordMeaning } from '@/domain/exerciseDisplay'
import { capitalFirst } from '@/domain/layoutScale'
import { orderAnswerText } from '@/domain/answers'
import {
  isChoiceQuestion,
  type ChoiceQuestion,
  type MatchQuestion,
  type OrderQuestion,
  type TypeQuestion,
} from '@/domain/content'
import { cx } from '@/lib/cx'
import { AidContext, FULL_AID } from '@/hooks/useReadingAid'
import { typeTitleRole, useKeyboardInset } from '@/hooks/useKeyboardInset'
import { itemsById, kanaTexts } from '@/services/local/contentService'
import { collect } from './sweepData'
import { t } from '@/strings'

/**
 * Halaman uji (hanya `npm run dev`): satu soal dari konten di bingkai layar belajar (bilah atas, isi, tombol atau
 * lembar umpan balik), dipakai untuk tangkapan layar tata letak. Parameter: `q` (teks yang dimuat soal), `type`,
 * `n` (urutan kecocokan), `state` (idle, half, picked, right, wrong), `romaji=0`, `theme=dark`. Soal isian buatan
 * sendiri: `type=L09&before=…&fill=jawaban&after=…&wrong=pengecoh` (wrong boleh berulang) dan `prompt` (arti); soal
 * ketik Paw: `type=L07&say=jawaban&instruction=soalnya` (dan `speaker`); soal
 * susun buatan sendiri: `type=L06&tokens=a|b|c&wrong=pengecoh`.
 */
const noop = () => undefined

export function QuestionShot() {
  const [params] = useSearchParams()
  const all = useMemo(() => collect().filter((entry) => !entry.chat), [])
  const keyboardInset = useKeyboardInset(params.get('type') === 'L07')
  const type = params.get('type')
  const filter = params.get('q') ?? ''
  const key = params.get('k')
  const matches = all.filter(
    (entry) =>
      (!key || entry.key === key) &&
      (!type || entry.question.type === type) &&
      (!filter || JSON.stringify(entry.question).includes(filter)),
  )
  const say = params.get('say')
  const fill = params.get('fill')
  const entry = say
    ? {
        key: `say ${say}`,
        question:
          type === 'L07'
            ? ({
                id: 'say',
                type: 'L07',
                prompt: { id: params.get('prompt') ?? 'Saya adalah guru.' },
                instruction: params.get('instruction') ?? undefined,
                speakerLine: params.get('speaker') ?? undefined,
                accept: [say],
                items: params.getAll('item'),
              } as TypeQuestion)
            : ({
                id: 'say',
                type: 'L03',
                prompt: { jp: say, audioText: params.get('kana') ?? say },
                choices: ['Arti pertama', 'Arti kedua'],
                answer: 'Arti pertama',
                items: params.getAll('item'),
              } as unknown as ChoiceQuestion),
      }
    : type === 'L09' && fill !== null
      ? {
          key: `fill ${fill}`,
          question: {
            id: 'fill',
            type: 'L09',
            prompt: {
              before: params.get('before') ?? '',
              after: params.get('after') ?? '',
              id: params.get('prompt') ?? 'Kalimat contoh.',
            },
            choices: [fill, ...params.getAll('wrong')],
            answer: fill,
            items: [],
          } as ChoiceQuestion,
        }
      : type === 'L06' && params.get('tokens') !== null
        ? {
            key: `order ${params.get('tokens')}`,
            question: {
              id: 'order',
              type: 'L06',
              prompt: { id: params.get('prompt') ?? 'Kalimat contoh.' },
              tokens: (params.get('tokens') ?? '').split('|'),
              distractors: params.getAll('wrong'),
              items: [],
            } as OrderQuestion,
          }
        : type === 'L01' && params.get('word') !== null
          ? {
              key: `word ${params.get('word')}`,
              question: {
                id: 'word',
                type: 'L01',
                prompt: { jp: params.get('word') ?? '' },
                ...(params.get('meaning') ? { meaning: params.get('meaning')! } : {}),
                choices: [params.get('answer') ?? 'ao', ...params.getAll('wrong')],
                answer: params.get('answer') ?? 'ao',
                items: [],
              } as ChoiceQuestion,
            }
          : type === 'L02' && params.get('letter') !== null
            ? {
                key: `letter ${params.get('letter')}`,
                question: {
                  id: 'letter',
                  type: 'L02',
                  audioText: params.get('letter') ?? '',
                  choices: [params.get('letter') ?? '', ...params.getAll('wrong')],
                  answer: params.get('letter') ?? '',
                  items: [],
                } as unknown as ChoiceQuestion,
              }
            : matches[Number(params.get('n') ?? 0)]
  const state = params.get('state') ?? 'idle'
  const romaji = params.get('romaji') !== '0'
  if (!entry) return <p data-missing>tidak ada soal</p>
  const { question } = entry
  const choice = isChoiceQuestion(question) ? question : null
  const choiceLocked = Boolean(choice)
  const typed = question.type === 'L07' ? (question as TypeQuestion) : null
  const answer = choice
    ? choice.answer
    : question.type === 'L06'
      ? orderAnswerText(question as OrderQuestion)
      : typed
        ? (typed.accept[0] ?? '')
        : ''
  const wrongPick = choice?.choices.find((c) => c !== choice.answer) ?? null
  const almost = state === 'almost'
  const checked = state === 'right' || state === 'wrong' || almost
  const selected = choice
    ? state === 'right'
      ? choice.answer
      : state === 'wrong'
        ? wrongPick
        : state === 'picked'
          ? choice.choices[0]
          : null
    : null
  const order = question.type === 'L06' ? (question as OrderQuestion) : null
  const picked =
    order && state !== 'idle'
      ? order.tokens
          .map((_, index) => index)
          .slice(0, state === 'half' ? Math.ceil(order.tokens.length / 2) : undefined)
      : []
  const wordMeaning = readingWordMeaning(question, itemsById, (text) => kanaTexts.has(text))
  const meaningLine = wordMeaning ? (
    <span className={playerStyles.fbMeaning} data-feedback-meaning="">
      {mixedParts(t.feedback.wordMeaning(wordMeaning.word, wordMeaning.meaning)).map(
        (part, index) => (part.jp ? <Jp key={index}>{part.text}</Jp> : part.text),
      )}
    </span>
  ) : undefined
  return (
    <AidContext value={{ ...FULL_AID, romaji }}>
      <SpeakerMood value={state === 'right' ? 'happy' : state === 'wrong' ? 'sad' : 'idle'}>
        <div
          className={cx(
            playerStyles.screen,
            choiceLocked && playerStyles.choiceLocked,
            state === 'wrong' && !choiceLocked && playerStyles.centerExercises,
            state === 'wrong' &&
              (entry.question.type === 'L06' || entry.question.type === 'L07') &&
              playerStyles.reviewing,
          )}
          data-shot={entry.key}
          data-keyboard={keyboardInset > 0 ? typeTitleRole(question) : undefined}
          style={
            keyboardInset > 0
              ? ({ '--keyboard-inset': `${keyboardInset}px` } as CSSProperties)
              : undefined
          }
        >
          <div className={playerStyles.top}>
            <IconButton icon="close" label={t.lesson.exitLabel} />
            <div className={playerStyles.barWrap}>
              <ProgressBar value={0.4} label={t.lesson.progressLabel} tone="success" flash={0} />
            </div>
          </div>
          <div className={playerStyles.body}>
            {choice ? (
              <ChoiceExercise
                question={choice}
                checked={checked}
                selected={selected ?? null}
                onSelect={noop}
                autoAudio={false}
              />
            ) : question.type === 'L05' ? (
              <MatchExercise question={question as MatchQuestion} onDone={noop} />
            ) : order ? (
              <OrderExercise
                question={order}
                checked={checked}
                correct={state === 'right'}
                reviewingCorrection={state === 'wrong'}
                picked={picked}
                onChange={noop}
                autoAudio={false}
              />
            ) : typed ? (
              <TypeExercise
                question={typed}
                checked={checked}
                correct={checked ? state !== 'wrong' : null}
                reviewingCorrection={state === 'wrong'}
                value={
                  almost
                    ? (params.get('typed') ?? answer)
                    : state === 'right'
                      ? answer
                      : state === 'wrong'
                        ? 'あいうえお'
                        : ''
                }
                onChange={noop}
                autoAudio={false}
              />
            ) : null}
          </div>
          <div className={playerStyles.dock}>
            {checked && (
              <FeedbackPanel
                correct={state !== 'wrong'}
                warn={almost}
                compact={choiceLocked}
                title={
                  almost
                    ? t.chat.almost
                    : state === 'right'
                      ? t.feedback.praise[0]
                      : t.feedback.wrong
                }
                detail={
                  almost ? (
                    <>
                      {t.pawCourse.almost}
                      <FeedbackAnswer text={answer} />
                    </>
                  ) : choiceLocked ? (
                    meaningLine
                  ) : state === 'wrong' ? (
                    <>
                      <span>{t.feedback.correctAnswer}</span>
                      <div className={playerStyles.fbAnswer}>
                        {/[぀-ヿ一-龯]/.test(answer) ? (
                          <FeedbackAnswer text={answer} />
                        ) : question.type === 'L06' ? (
                          capitalFirst(answer)
                        ) : (
                          answer
                        )}
                      </div>
                    </>
                  ) : undefined
                }
                onContinue={noop}
              />
            )}
            {question.type !== 'L05' && (
              <div
                className={cx(playerStyles.foot, checked && playerStyles.footHeld)}
                aria-hidden={checked || undefined}
              >
                <Button block disabled={state === 'idle'}>
                  {t.common.check}
                </Button>
              </div>
            )}
          </div>
        </div>
      </SpeakerMood>
    </AidContext>
  )
}

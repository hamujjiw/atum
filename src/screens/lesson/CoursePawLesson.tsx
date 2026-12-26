import { useCallback, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router'
import type { Card, Item, TypeQuestion } from '@/domain/content'
import { paw02 } from '@/domain/paw02'
import {
  coursePaw,
  coursePawReady,
  coursePawStepItemIds,
  coursePawWordId,
  nextPaw,
  type CoursePaw,
  type CoursePawStep,
} from '@/domain/pawCourse'
import { useAdmin } from '@/hooks/useAdmin'
import { nextIncompletePawId, PAW_MAP_CITIES, pawCityPaws, pawReleased } from '@/domain/pawMap'
import { useAppState } from '@/hooks/useAppState'
import { itemsById } from '@/services/local/contentService'
import { sessionQuestions, stepSessions } from '@/domain/pawDrill'
import { localeService } from '@/services/local/localeService'
import { t } from '@/strings'
import { NotReady } from './NotReady'
import { PawFlow } from './PawFlow'
import { coursePawQuestions, withPatternNotes } from './pawQuestions'
import { gradeCoursePawTyped, loadNearMiss } from './typedGrade'

const copy = t.pawCourse

const local = (text: { id: string; en: string }) => text[localeService.locale]
const pawNumber = (id: string) => Number(id.replace('paw-', ''))
const titleOf = (id: string) =>
  id === paw02.id || coursePaw(id) ? local((coursePaw(id) ?? paw02).title) : t.paw01.title

function itemsFor(paw: CoursePaw) {
  const items: Record<string, Item> = { ...itemsById }
  for (const { char, reading, example } of paw.carriers) {
    const id = `kanji:${char}`
    const item = itemsById[id]!
    const carrier = item.carrier!
    items[id] = {
      ...item,
      meaning: carrier.meaning,
      kana: reading,
      on: undefined,
      kun: undefined,
      words:
        carrier.jp !== char
          ? [carrier]
          : example
            ? [{ jp: example.jp, kana: example.kana, meaning: local(example.meaning) }]
            : [],
    }
  }
  return items
}

function cardsFor(step: CoursePawStep): Card[] {
  return step.cards.flatMap<Card>((card) => {
    if ('words' in card)
      return card.words.map((key) => ({ kind: 'word', itemId: coursePawWordId(key) }))
    if ('carrier' in card) return [{ kind: 'word', itemId: `kanji:${card.carrier}` }]
    return [
      {
        kind: 'pattern',
        title: card.title,
        use: card.use && local(card.use),
        body: local(card.body),
        inline: true,
        examples: card.examples.map(({ jp, meaning }) => ({
          jp,
          meaning: local(meaning),
          audioText: jp,
        })),
      },
    ]
  })
}

export function CoursePawLesson({ paw }: { paw: CoursePaw }) {
  const { progress } = useAppState()
  const navigate = useNavigate()
  // Admin membuka Paw mana pun untuk memeriksa soalnya, seperti pelajaran terkunci di peta.
  const admin = useAdmin()
  const released = pawReleased(paw.id, admin)
  const ready = admin || coursePawReady(paw, progress)
  const canBuild = released && ready
  const items = useMemo(() => (canBuild ? itemsFor(paw) : itemsById), [canBuild, paw])
  const sessions = useMemo(
    () =>
      canBuild
        ? paw.steps.map((step) => {
            const questions = withPatternNotes(coursePawQuestions(paw, step), step.key, (key) => {
              const entry = step.exercises.find((exercise) => exercise.key === key)
              return entry?.kind === 'write'
                ? {
                    pawId: paw.id,
                    pattern: entry.target,
                    title: paw.patterns[entry.target]!.title,
                    prompt: entry.prompt,
                    answers: [entry.example, ...entry.accept],
                  }
                : undefined
            })
            return stepSessions(step).map(({ cards, exercises }) => ({
              cards: cardsFor({ ...step, cards }),
              questions: sessionQuestions(questions, exercises),
              exercises: exercises.map((key) =>
                step.exercises.find((exercise) => exercise.key === key)!,
              ),
              taught: coursePawStepItemIds({ ...step, cards }),
            }))
          })
        : [],
    [canBuild, paw],
  )
  useEffect(() => {
    void loadNearMiss()
  }, [])
  const gradeTyped = useCallback(
    (index: number, question: TypeQuestion, value: string) =>
      gradeCoursePawTyped(
        paw,
        paw.steps[index]?.exercises.find(({ key }) => key === question.id),
        value,
      ),
    [paw],
  )
  if (!released) {
    // Tanpa Paw rilis yang belum lulus, NotReady memakai tombol kembali ke peta.
    const target = nextIncompletePawId(progress)
    return (
      <NotReady
        message={copy.unreleased}
        action={
          target
            ? { label: titleOf(target), onClick: () => navigate(`/pelajaran/${target}`) }
            : undefined
        }
        secondary={
          target ? { label: t.summary.backToMap, onClick: () => navigate('/belajar') } : undefined
        }
      />
    )
  }
  if (!ready) {
    // Langsung ke Paw pertama yang belum lulus, bukan mundur satu Paw demi satu Paw.
    const city = PAW_MAP_CITIES.find((id) => pawCityPaws[id].some((entry) => entry.id === paw.id))
    const inCity = nextIncompletePawId(progress, city)
    const target =
      inCity && inCity !== paw.id ? inCity : (nextIncompletePawId(progress) ?? paw.prev)
    return (
      <NotReady
        message={copy.locked(titleOf(paw.prev))}
        action={{ label: titleOf(target), onClick: () => navigate(`/pelajaran/${target}`) }}
        secondary={{ label: t.summary.backToMap, onClick: () => navigate('/belajar') }}
      />
    )
  }
  const next = nextPaw(paw.id)
  const following = next && pawReleased(next.id, admin) ? next : undefined
  return (
    <PawFlow
      key={paw.id}
      id={paw.id}
      title={local(paw.title)}
      mastered={copy.mastered(pawNumber(paw.id))}
      productionRetry={copy.productionRetry}
      next={
        following && {
          label: local(following.title),
          onClick: () => navigate(`/pelajaran/${following.id}`),
        }
      }
      steps={paw.steps}
      sessions={sessions}
      items={items}
      gradeTyped={gradeTyped}
    />
  )
}

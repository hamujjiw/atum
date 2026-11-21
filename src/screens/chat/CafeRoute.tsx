import { useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { ListenButton } from '@/components/exercises/ListenButton'
import { Button, Cat, Jp } from '@/components/ui'
import {
  CAFE_UNIT,
  cafeAvailable,
  cafeCheckReady,
  isDrinkOrder,
  type CafeAttempt,
} from '@/domain/cafe'
import { chatFor } from '@/domain/chat'
import type { CafeScript } from '@/domain/content'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { useMascot } from '@/hooks/useMascot'
import { contentService, progressService } from '@/services'
import { course, itemsById } from '@/services/local/contentService'
import { t } from '@/strings'
import { Loading } from '../lesson/NotReady'
import styles from './CafeRoute.module.css'

export function CafeRoute() {
  const [params] = useSearchParams()
  const attempt = params.get('cek') === '1' ? 'delayed' : 'practice'
  return <CafeSession key={attempt} attempt={attempt} />
}

function CafeSession({ attempt }: { attempt: CafeAttempt }) {
  const { progress } = useAppState()
  const [allowed] = useState(
    () =>
      cafeAvailable(course, progress) &&
      (attempt === 'practice' || cafeCheckReady(progress, Date.now())),
  )
  const unit = useAsync(() => contentService.getUnit(CAFE_UNIT), [])
  if (!allowed) return <Navigate to="/belajar" replace />
  if (unit.status === 'loading') return <Loading />
  if (!unit.data?.cafe) return <Navigate to="/belajar" replace />
  return <CafeOrder script={unit.data.cafe} delayed={attempt === 'delayed'} />
}

function CafeOrder({ script, delayed }: { script: CafeScript; delayed: boolean }) {
  const navigate = useNavigate()
  const partner = chatFor(course, CAFE_UNIT, useMascot())?.partner
  const order = delayed ? script.delayed : script.practice
  const target = itemsById[order.drink]
  const [typed, setTyped] = useState('')
  const [composing, setComposing] = useState(false)
  const [result, setResult] = useState<{ drink: string | null } | null>(null)
  const home = () => navigate('/belajar')
  const title = delayed ? t.cafe.delayedTitle : t.cafe.practiceTitle
  if (!target) return <Navigate to="/belajar" replace />

  const heard = result?.drink ? itemsById[result.drink] : undefined
  const matched = heard?.id === target.id
  const model = `${target.jp}をください。`

  return (
    <main className={styles.screen}>
      <h1>{title}</h1>
      {!result ? (
        <>
          <p>{delayed ? t.cafe.delayedGoal : t.cafe.practiceGoal}</p>
          <div className={styles.npc}>
            <Cat mascot={partner} size="calc(2 * var(--space-8))" label="" />
            <Jp size="sentence">{order.line}</Jp>
            <ListenButton text={order.audioText} />
          </div>
          <form
            className={styles.form}
            onSubmit={(event) => {
              event.preventDefault()
              if (!typed.trim() || composing) return
              const drink =
                script.drinks.find((id) => {
                  const item = itemsById[id]
                  return item ? isDrinkOrder(typed, item) : false
                }) ?? null
              void progressService.recordCafeAttempt(
                delayed ? 'delayed' : 'practice',
                drink === target.id,
              )
              setResult({ drink })
            }}
          >
            <label htmlFor="cafe-order">{t.cafe.typeOrder}</label>
            <input
              id="cafe-order"
              lang="ja"
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              maxLength={80}
              aria-describedby="cafe-help"
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              onCompositionStart={() => setComposing(true)}
              onCompositionEnd={() => setComposing(false)}
            />
            <p id="cafe-help" className={styles.note}>
              {t.cafe.inputHelp}
            </p>
            <Button type="submit" block disabled={!typed.trim() || composing}>
              {t.cafe.send}
            </Button>
          </form>
          <Button block variant="ghost" onClick={home}>
            {t.common.back}
          </Button>
        </>
      ) : (
        <>
          <div className={styles.npc} role="status">
            <Cat mascot={partner} size="calc(2 * var(--space-8))" label="" />
            {heard && <Jp size="sentence">{heard.jp}、どうぞ。</Jp>}
          </div>
          <h2>{matched ? t.cafe.served : t.cafe.exampleTitle}</h2>
          {!matched && (
            <>
              <p>
                {heard?.meaning && target.meaning
                  ? t.cafe.otherDrink(heard.meaning, target.meaning)
                  : t.cafe.exampleBody}
              </p>
              <Jp size="sentence">{model}</Jp>
            </>
          )}
          {!delayed && <p className={styles.note}>{t.cafe.dueLater}</p>}
          <Button block onClick={home}>
            {t.common.continue}
          </Button>
        </>
      )}
    </main>
  )
}

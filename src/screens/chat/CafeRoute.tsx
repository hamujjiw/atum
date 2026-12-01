import { useId, useState, type FormEvent } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { ListenButton } from '@/components/exercises/ListenButton'
import { FeedbackPanel } from '@/components/player/FeedbackPanel'
import { Button, Cat, Icon, Jp } from '@/components/ui'
import {
  CAFE_UNIT,
  cafeAvailable,
  cafeCheckReady,
  isDrinkOrder,
  type CafeAttempt,
} from '@/domain/cafe'
import { chatFor } from '@/domain/chat'
import type { CafeScript } from '@/domain/content'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { useMascot } from '@/hooks/useMascot'
import { contentService, progressService } from '@/services'
import { course, itemsById } from '@/services/local/contentService'
import { t } from '@/strings'
import { Loading } from '../lesson/NotReady'
import styles from './Chat.module.css'
import { ChatBubble, ChatSituation, ChatStage, ChatTypingField } from './ChatPresentation'

export function CafeRoute() {
  const [params] = useSearchParams()
  const attempt = params.get('cek') === '1' ? 'delayed' : 'practice'
  return <CafeSession key={attempt} attempt={attempt} />
}

function CafeSession({ attempt }: { attempt: CafeAttempt }) {
  const { progress } = useAppState()
  const admin = useAdmin()
  const [allowed] = useState(
    () =>
      admin ||
      (cafeAvailable(course, progress) &&
        (attempt === 'practice' || cafeCheckReady(progress, Date.now()))),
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
  const formId = useId()
  const [typed, setTyped] = useState('')
  const [composing, setComposing] = useState(false)
  const [result, setResult] = useState<{ drink: string | null } | null>(null)
  const home = () => navigate('/belajar')
  const title = delayed ? t.cafe.delayedTitle : t.cafe.practiceTitle
  if (!target) return <Navigate to="/belajar" replace />

  const heard = result?.drink ? itemsById[result.drink] : undefined
  const matched = heard?.id === target.id
  const model = `${target.jp}をください。`

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!typed.trim() || composing) return
    const drink =
      script.drinks.find((id) => {
        const item = itemsById[id]
        return item ? isDrinkOrder(typed, item) : false
      }) ?? null
    void progressService.recordCafeAttempt(delayed ? 'delayed' : 'practice', drink === target.id)
    setResult({ drink })
  }

  return (
    <main className={styles.screen}>
      <ChatStage
        scene={delayed ? 'stasiun' : 'restoran'}
        label={title}
        className={styles.orderStage}
        controls={
          <>
            <button
              type="button"
              className={styles.round}
              aria-label={t.common.back}
              onClick={home}
            >
              <Icon name="close" size={22} strokeWidth={2.6} />
            </button>
            <h1 className={styles.orderTitle}>{title}</h1>
          </>
        }
      >
        <div className={styles.thread}>
          <ChatBubble side="them" role={result ? 'status' : undefined}>
            {!result && <ListenButton text={order.audioText} />}
            <Jp className={styles.line}>{heard ? `${heard.jp}、どうぞ。` : order.line}</Jp>
          </ChatBubble>
          {result && (
            <ChatBubble side="me">
              <Jp className={styles.line}>{typed}</Jp>
            </ChatBubble>
          )}
        </div>
        <div className={styles.cats}>
          <span className={styles.cat} data-side="them">
            <span className={styles.figure}>
              <Cat
                mascot={partner}
                mood={result ? 'happy' : 'idle'}
                size="var(--cat-fit)"
                label=""
              />
            </span>
            {partner && <span className={styles.nameplate}>{t.mascots[partner].name}</span>}
          </span>
          <span className={styles.cat}>
            <span className={styles.figure}>
              <Cat mood={matched ? 'cheer' : 'idle'} size="var(--cat-fit)" label="" />
            </span>
          </span>
        </div>
      </ChatStage>
      {!result ? (
        <>
          <form className={styles.panel} id={formId} onSubmit={submit}>
            <ChatSituation>{delayed ? t.cafe.delayedGoal : t.cafe.practiceGoal}</ChatSituation>
            <ChatTypingField
              label={t.cafe.typeOrder}
              hint={t.cafe.inputHelp}
              maxLength={80}
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              onCompositionStart={() => setComposing(true)}
              onCompositionEnd={() => setComposing(false)}
            />
          </form>
          <div className={styles.foot}>
            <Button type="submit" form={formId} block disabled={!typed.trim() || composing}>
              {t.cafe.send}
            </Button>
          </div>
        </>
      ) : (
        <FeedbackPanel
          inline
          correct={matched}
          note={!matched}
          title={
            matched
              ? t.cafe.served
              : heard?.meaning && target.meaning
                ? t.cafe.otherDrink(heard.meaning, target.meaning)
                : t.cafe.exampleTitle
          }
          detail={
            <>
              {!matched && (
                <>
                  <Jp as="p" className={styles.example}>
                    {model}
                  </Jp>
                </>
              )}
              {matched && !delayed && <p>{t.cafe.dueLater}</p>}
            </>
          }
          peek={false}
          onContinue={home}
        />
      )}
    </main>
  )
}

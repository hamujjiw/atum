import { useState } from 'react'
import { Button, Cat } from '@/components/ui'
import { displayStreak } from '@/domain/goals'
import { localDate } from '@/domain/dates'
import {
  POLL_CHAT,
  POLL_FEATURES,
  POLL_NOTE_MAX,
  POLL_OTHER_MAX,
  POLL_PRICES,
  type PollChat,
  type PollFeature,
  type PollPrice,
} from '@/domain/poll'
import { pollContext } from '@/domain/pollContext'
import { useAppState } from '@/hooks/useAppState'
import { pollService } from '@/services/pollService'
import { pollText as p } from '@/strings/poll'
import styles from './PollScreen.module.css'

/** Kucing pengguna dengan tampilan dan kostum yang sedang dipakai, di medalion matte seperti Feed Atum. */
function PollCat({ small = false }: { small?: boolean }) {
  return (
    <div className={small ? styles.catSmall : styles.cat} aria-hidden="true">
      <Cat
        mood="idle"
        expression="happy"
        size="102%"
        animated={!small}
        label=""
        className={styles.mascot}
      />
    </div>
  )
}

type Step = 'card' | 'intro' | 'feature' | 'price' | 'chat' | 'note' | 'thanks'
const QUESTIONS: Step[] = ['feature', 'price', 'chat', 'note']

/** Polling sekali isi: satu langkah per layar, satu ketuk per pertanyaan langsung lanjut, tanpa tombol Nanti. */
export function PollScreen({ account, onDone }: { account: string; onDone: () => void }) {
  const { user, progress } = useAppState()
  const [step, setStep] = useState<Step>('card')
  const [feature, setFeature] = useState<PollFeature | null>(null)
  const [other, setOther] = useState('')
  const [price, setPrice] = useState<PollPrice | null>(null)
  const [note, setNote] = useState('')
  const [sending, setSending] = useState(false)
  const [chat, setChat] = useState<PollChat | null>(null)
  const [closed, setClosed] = useState(false)
  const [reward, setReward] = useState(0)

  const send = async () => {
    if (!feature || !price || !chat || sending) return
    setSending(true)
    const context = pollContext(progress, user?.badges['penakluk-kana'] !== undefined)
    const { status, reward: gained } = await pollService.submit(account, {
      feature,
      featureOther: other,
      price,
      chat,
      note,
      ...context,
      streak: user ? displayStreak(user.stats, localDate()) : 0,
    })
    setReward(gained)
    setClosed(status === 'closed')
    setStep('thanks')
  }

  const index = QUESTIONS.indexOf(step)
  const head = index >= 0 && (
    <>
      <PollCat small />
      <div className={styles.progress}>
        <span className={styles.stepText}>{p.step(index + 1, QUESTIONS.length)}</span>
        <span className={styles.track} aria-hidden="true">
          <span
            className={styles.fill}
            style={{ width: `${((index + 1) / QUESTIONS.length) * 100}%` }}
          />
        </span>
      </div>
    </>
  )

  const options = <T extends string>(
    list: readonly T[],
    labels: Record<T, string>,
    selected: T | null,
    pick: (value: T) => void,
  ) => (
    <div className={styles.options} role="group">
      {list.map((value) => (
        <button
          key={value}
          type="button"
          className={styles.option}
          aria-pressed={selected === value}
          onClick={() => pick(value)}
        >
          <span className={styles.radio} aria-hidden="true" />
          <span className={styles.optionLabel}>{labels[value]}</span>
        </button>
      ))}
    </div>
  )

  let body
  if (step === 'card') {
    body = (
      <>
        <PollCat />
        <div className={styles.card}>
          <span className={styles.accent} aria-hidden="true" />
          <span className={styles.cardBody}>
            <h1 className={styles.cardTitle}>{p.cardTitle}</h1>
            <span className={styles.cardMeta}>{p.cardBody}</span>
          </span>
        </div>
        <Button block autoFocus onClick={() => setStep('intro')}>
          {p.start}
        </Button>
      </>
    )
  } else if (step === 'intro') {
    body = (
      <>
        <PollCat />
        <p className={styles.lead}>{p.introBody}</p>
        <Button block autoFocus onClick={() => setStep('feature')}>
          {p.next}
        </Button>
      </>
    )
  } else if (step === 'feature') {
    body = (
      <>
        {head}
        <h1 className={styles.question}>{p.feature}</h1>
        {options(POLL_FEATURES, p.features, feature, (value) => {
          setFeature(value)
          if (value !== 'lainnya') setStep('price')
        })}
        {feature === 'lainnya' && (
          <form
            className={styles.other}
            onSubmit={(event) => {
              event.preventDefault()
              if (other.trim()) setStep('price')
            }}
          >
            <label className={styles.field}>
              <span className="sr-only">{p.otherLabel}</span>
              <input
                value={other}
                autoFocus
                maxLength={POLL_OTHER_MAX}
                placeholder={p.otherPlaceholder}
                onChange={(event) => setOther(event.target.value)}
              />
            </label>
            <Button type="submit" block disabled={!other.trim()}>
              {p.next}
            </Button>
          </form>
        )}
      </>
    )
  } else if (step === 'price') {
    body = (
      <>
        {head}
        <h1 className={styles.question}>{p.price}</h1>
        {options(POLL_PRICES, p.prices, price, (value) => {
          setPrice(value)
          setStep('chat')
        })}
      </>
    )
  } else if (step === 'chat') {
    body = (
      <>
        {head}
        <h1 className={styles.question}>{p.chat}</h1>
        {options(POLL_CHAT, p.chats, chat, (value) => {
          setChat(value)
          setStep('note')
        })}
      </>
    )
  } else if (step === 'note') {
    body = (
      <form
        className={styles.stack}
        onSubmit={(event) => {
          event.preventDefault()
          void send()
        }}
      >
        {head}
        <h1 className={styles.question}>{p.note}</h1>
        <label className={styles.field}>
          <span className="sr-only">{p.note}</span>
          <textarea
            value={note}
            rows={4}
            maxLength={POLL_NOTE_MAX}
            placeholder={p.notePlaceholder}
            onChange={(event) => setNote(event.target.value)}
          />
        </label>
        <Button type="submit" block disabled={sending}>
          {p.send}
        </Button>
      </form>
    )
  } else {
    body = (
      <>
        <PollCat />
        <h1 className={styles.thanks} role="status">
          {closed ? p.closed : p.thanks}
        </h1>
        {reward > 0 && <p className={styles.reward}>{p.reward(reward)}</p>}
        <Button block autoFocus onClick={onDone}>
          {p.next}
        </Button>
      </>
    )
  }

  return (
    <main className={styles.screen} data-poll={step}>
      <div key={step} className={styles.block}>
        {body}
      </div>
    </main>
  )
}

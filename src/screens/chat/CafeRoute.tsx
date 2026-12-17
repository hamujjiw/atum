import { useEffect, useId, useState, type FormEvent } from 'react'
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
import { toKana } from '@/domain/romaji'
import { cx } from '@/lib/cx'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { useKanaInput } from '@/hooks/useKanaInput'
import { useMascot } from '@/hooks/useMascot'
import { useSpeaking } from '@/hooks/useSpeaking'
import { audioService, contentService, progressService } from '@/services'
import { course, itemsById } from '@/services/local/contentService'
import { t } from '@/strings'
import { Loading, NotReady } from '../lesson/NotReady'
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
  if (unit.status === 'failed')
    return (
      <NotReady
        message={t.lesson.loadFailed}
        action={{ label: t.common.retry, onClick: unit.retry }}
      />
    )
  if (!unit.data?.cafe) return <Navigate to="/belajar" replace />
  return <CafeOrder script={unit.data.cafe} delayed={attempt === 'delayed'} />
}

function CafeOrder({ script, delayed }: { script: CafeScript; delayed: boolean }) {
  const navigate = useNavigate()
  const { user } = useAppState()
  const autoAudio = user?.settings.autoAudio ?? true
  const [music, setMusic] = useState(user?.settings.music !== false)
  const speaking = useSpeaking()
  const partner = chatFor(course, CAFE_UNIT, useMascot())?.partner
  const order = delayed ? script.delayed : script.practice
  const target = itemsById[order.drink]
  const formId = useId()
  const [typed, setTyped] = useState('')
  const [composing, setComposing] = useState(false)
  const kanaInput = useKanaInput(setTyped, false, { preserveKana: true })
  const [result, setResult] = useState<{ drink: string | null; text: string } | null>(null)
  const title = delayed ? t.cafe.delayedTitle : t.cafe.practiceTitle

  const heard = result?.drink ? itemsById[result.drink] : undefined
  const matched = Boolean(target && heard?.id === target.id)
  const spokenLine = heard ? `${heard.jp}、どうぞ。` : order.line
  const speakerOption = partner ? { speaker: partner } : undefined

  // Musik jazz latar sama seperti obrolan kucing; berhenti saat halaman ditinggalkan.
  useEffect(() => {
    audioService.startMusic()
    return () => audioService.stopMusic()
  }, [])

  // Muat awal sapaan dan semua kemungkinan balasan minuman supaya langsung berbunyi tanpa jeda.
  useEffect(() => {
    const entries = [order.line, order.audioText]
    for (const id of script.drinks) {
      const item = itemsById[id]
      if (item) entries.push(`${item.jp}、どうぞ。`)
    }
    audioService.preload(entries.map((text) => (partner ? { text, speaker: partner } : text)))
  }, [order.line, order.audioText, script.drinks, partner])

  // Putar otomatis sapaan pembuka dan balasan pesanan saat `autoAudio` menyala.
  useEffect(() => {
    if (autoAudio) {
      if (!result) {
        audioService.play(order.line, partner ? { speaker: partner } : undefined)
      } else if (heard) {
        audioService.play(`${heard.jp}、どうぞ。`, partner ? { speaker: partner } : undefined)
      }
    }
    return () => audioService.stop()
  }, [autoAudio, result, order.line, heard, partner])

  if (!target) return <Navigate to="/belajar" replace />

  const model = `${target.jp}をください。`

  const home = () => {
    audioService.stopMusic()
    navigate('/belajar')
  }

  const toggleMusic = () => {
    const on = !music
    setMusic(on)
    void progressService.updateSettings({ music: on }).then(() => {
      if (on) audioService.startMusic()
      else audioService.stopMusic()
    })
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!typed.trim() || composing) return
    const finalized = toKana(typed, { final: true, preserveKana: true }).trim()
    if (!finalized) return
    const drink =
      script.drinks.find((id) => {
        const item = itemsById[id]
        return item ? isDrinkOrder(finalized, item) : false
      }) ?? null
    void progressService.recordCafeAttempt(delayed ? 'delayed' : 'practice', drink === target.id)
    if (!drink) audioService.cue('wrong')
    setTyped(finalized)
    setResult({ drink, text: finalized })
  }

  return (
    <main className={styles.screen}>
      <ChatStage
        scene={delayed ? 'kios' : 'kafe'}
        label={title}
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
            <button
              type="button"
              className={styles.round}
              aria-pressed={music}
              aria-label={music ? t.chat.musicOff : t.chat.musicOn}
              onClick={toggleMusic}
            >
              <Icon name={music ? 'music' : 'musicOff'} size={20} strokeWidth={2.2} />
            </button>
          </>
        }
      >
        <div className={styles.thread}>
          <ChatBubble side="them" role={result ? 'status' : undefined}>
            <ListenButton text={spokenLine} options={speakerOption} />
            <Jp className={styles.line}>{spokenLine}</Jp>
          </ChatBubble>
          {result && (
            <ChatBubble side="me">
              <Jp className={styles.line}>{result.text}</Jp>
            </ChatBubble>
          )}
        </div>
        <div className={styles.cats}>
          <span className={styles.cat} data-side="them">
            <span className={styles.figure}>
              <Cat
                mascot={partner}
                mood={result ? (matched ? 'happy' : result.drink ? 'idle' : 'sad') : 'idle'}
                facing="right"
                talking={speaking}
                size="var(--cat-fit)"
                label=""
              />
            </span>
            {partner && <span className={styles.nameplate}>{t.mascots[partner].name}</span>}
          </span>
          <span className={styles.cat} data-side="me">
            <span className={styles.figure}>
              <Cat mood={matched ? 'cheer' : 'idle'} facing="left" size="var(--cat-fit)" label="" />
            </span>
          </span>
        </div>
      </ChatStage>
      <form className={styles.panel} id={formId} onSubmit={submit}>
        <ChatSituation>{delayed ? t.cafe.delayedGoal : t.cafe.practiceGoal}</ChatSituation>
        <ChatTypingField
          label={t.cafe.typeOrder}
          hint={t.cafe.inputHelp}
          placeholder={t.chat.typePlaceholder}
          maxLength={80}
          value={typed}
          disabled={Boolean(result)}
          onChange={kanaInput.onChange}
          onCompositionStart={() => {
            setComposing(true)
            kanaInput.onCompositionStart()
          }}
          onCompositionEnd={(event) => {
            setComposing(false)
            kanaInput.onCompositionEnd(event)
          }}
        />
      </form>
      <div className={styles.dock}>
        {result && (
          <FeedbackPanel
            compact={matched && delayed}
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
                  <Jp as="p" className={styles.example}>
                    {model}
                  </Jp>
                )}
                {matched && !delayed && <p>{t.cafe.dueLater}</p>}
              </>
            }
            peek={false}
            onContinue={home}
          />
        )}
        <div
          className={cx(styles.foot, styles.footCafe, result !== null && styles.footHeld)}
          aria-hidden={result !== null || undefined}
        >
          <Button
            type="submit"
            form={formId}
            block
            disabled={Boolean(result) || !typed.trim() || composing}
          >
            {t.cafe.send}
          </Button>
        </div>
      </div>
    </main>
  )
}

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { useNavigate } from 'react-router'
import { Cat, Icon, IconButton, Jp } from '@/components/ui'
import type { CatExpression, CatMood } from '@/domain/mascot'
import { dayPart } from '@/domain/dates'
import type { SetId } from '@/domain/costume'
import type { SrsItem } from '@/domain/srs'
import { useMascot, useWear } from '@/hooks/useMascot'
import { useJapanSeason } from '@/hooks/useJapanSeason'
import { cx } from '@/lib/cx'
import { itemsById } from '@/services/local/contentService'
import { t, type BubbleLine } from '@/strings'
import styles from './Profile.module.css'
import { SeasonalBackdrop } from '@/components/app/SeasonalBackdrop'

const FLOATERS = 6
const DEFAULT_FLOATERS = ['ね', 'こ', 'に', 'ゃ', 'あ', 'ん']
const LOVE_TAPS = 5
const COMBO_MS = 1500
const REACTION_MS = 1600
const LOVE_MS = 2600
const CYCLE_MS = 5000
/** Jarak jari bergeser di atas kucing yang dihitung satu elusan. */
const STROKE_PX = 70

const PET_EXPRESSIONS: readonly CatExpression[] = ['happy', 'wink', 'smug', 'laugh', 'shy']

interface Heart {
  id: number
  x: number
}

/** Kata dan huruf yang sudah dipelajari, melayang pelan di latar. */
function floatersOf(srs: Record<string, SrsItem>): string[] {
  const learned = Object.keys(srs)
    .map((id) => itemsById[id])
    .filter((item) => item && (item.type === 'kana' || item.type === 'vocab'))
    .map((item) => item?.jp ?? '')
    .filter((jp) => jp.length > 0 && jp.length <= 3)
  const picked = learned.slice(-FLOATERS)
  return [...picked, ...DEFAULT_FLOATERS].slice(0, FLOATERS)
}

interface ProfileHeroProps {
  catLabel: string
  name: string | null
  now: number
  goalDone: boolean
  srs: Record<string, SrsItem>
}

const CAT_SIZE = 236
/** Jarak kepala dari tepi bawah pita, untuk menaruh gelembung sapaan. */
const CAT_HEAD = 190
/** Kostum bertopi tinggi: gelembungnya naik supaya topinya tidak tertutup. */
const TALL_HEAD = 212
const TALL_SETS: ReadonlySet<SetId> = new Set([
  'bento',
  'penyihir',
  'astronot',
  'samurai',
  'kitsune',
])

export function ProfileHero({ catLabel, name, now, goalDone, srs }: ProfileHeroProps) {
  const season = useJapanSeason()
  const reactions = t.profile.reactions[useMascot()]
  const wear = useWear()
  const head = wear && TALL_SETS.has(wear) ? TALL_HEAD : CAT_HEAD
  const navigate = useNavigate()
  const [taps, setTaps] = useState(0)
  const [reaction, setReaction] = useState<{
    line: BubbleLine
    mood: CatMood
    expression: CatExpression
  } | null>(null)
  const [hearts, setHearts] = useState<Heart[]>([])
  const [cycle, setCycle] = useState(0)
  const combo = useRef({ count: 0, last: 0 })
  const reset = useRef(0)
  const stroke = useRef({ x: 0, moved: 0, down: false, petted: false })

  useEffect(() => () => window.clearTimeout(reset.current), [])

  useEffect(() => {
    if (reaction) return
    const timer = window.setInterval(() => setCycle((value) => value + 1), CYCLE_MS)
    return () => window.clearInterval(timer)
  }, [reaction])

  const part = dayPart(now)
  const asleep = part === 'night'
  const greeting = t.profile.greetings[part]
  const idleLine: BubbleLine =
    goalDone && !asleep
      ? t.profile.goalDone
      : { ...greeting, id: t.profile.greetName(greeting.id, name) }
  const line = reaction?.line ?? (cycle % 2 === 1 && !asleep ? t.profile.petHint : idleLine)
  const mood: CatMood = reaction?.mood ?? (asleep ? 'sleep' : 'idle')
  const expression: CatExpression | undefined =
    reaction?.expression ?? (asleep ? 'sleep' : undefined)
  const floaters = floatersOf(srs)

  const pet = () => {
    const time = Date.now()
    const count = time - combo.current.last < COMBO_MS ? combo.current.count + 1 : 1
    const love = count >= LOVE_TAPS
    combo.current = { count: love ? 0 : count, last: time }
    setTaps(taps + 1)
    setReaction(
      love
        ? { line: t.profile.love, mood: 'cheer', expression: 'love' }
        : {
            line: reactions[taps % reactions.length] ?? t.profile.love,
            mood: 'happy',
            expression: PET_EXPRESSIONS[taps % PET_EXPRESSIONS.length] ?? 'happy',
          },
    )
    const burst = love
      ? [-92, -58, 0, 58, 92]
      : [(taps % 2 ? 1 : -1) * Math.round(56 + Math.random() * 28)]
    setHearts((list) => [
      ...list.slice(-6),
      ...burst.map((x, index) => ({ id: taps * 10 + index, x })),
    ])
    window.clearTimeout(reset.current)
    reset.current = window.setTimeout(
      () => {
        setReaction(null)
        setHearts([])
      },
      love ? LOVE_MS : REACTION_MS,
    )
  }

  const strokeStart = (event: PointerEvent) => {
    stroke.current = { x: event.clientX, moved: 0, down: true, petted: false }
  }

  const strokeMove = (event: PointerEvent) => {
    const now = stroke.current
    if (!now.down) return
    now.moved += Math.abs(event.clientX - now.x)
    now.x = event.clientX
    if (now.moved < STROKE_PX) return
    now.moved = 0
    now.petted = true
    pet()
  }

  const strokeEnd = () => {
    stroke.current.down = false
  }

  return (
    <div className={styles.band} style={{ '--cat-head': `${head}px` } as CSSProperties}>
      <div className={styles.backdrop} aria-hidden="true">
        <SeasonalBackdrop variant="profile" />
      </div>
      <span className={styles.floaters} aria-hidden="true">
        {floaters.map((jp, index) => (
          <Jp key={index} style={{ '--i': index } as CSSProperties}>
            {jp}
          </Jp>
        ))}
      </span>
      <IconButton
        icon="settings"
        label={t.profile.settings}
        className={styles.settings}
        onClick={() => navigate('/pengaturan')}
      />
      <IconButton
        icon="hanger"
        label={t.wardrobe.title}
        className={styles.closetButton}
        onClick={() => navigate('/lemari')}
      />
      <p className={styles.bubbleSlot}>
        <span key={line.jp + line.id} className={styles.bubble}>
          <span className={styles.bubbleId}>{line.id}</span>
          {!reaction && <span className={styles.bubbleSeason}>{t.seasons[season]}</span>}
        </span>
      </p>
      <span className="sr-only" aria-live="polite">
        {reaction?.line.id}
      </span>
      <button
        type="button"
        className={styles.petCat}
        aria-label={t.profile.pet(catLabel)}
        onPointerDown={strokeStart}
        onPointerMove={strokeMove}
        onPointerUp={strokeEnd}
        onPointerCancel={strokeEnd}
        onPointerLeave={strokeEnd}
        onClick={() => {
          if (!stroke.current.petted) pet()
          stroke.current.petted = false
        }}
      >
        <span key={taps} className={cx(styles.catWrap, taps > 0 && styles.squish)}>
          <Cat mood={mood} expression={expression} size={CAT_SIZE} label="" />
        </span>
        {hearts.map((heart) => (
          <span
            key={heart.id}
            className={styles.heart}
            style={{ '--x': `${heart.x}px` } as CSSProperties}
            aria-hidden="true"
          >
            <Icon name="heart" size={28} />
          </span>
        ))}
      </button>
    </div>
  )
}

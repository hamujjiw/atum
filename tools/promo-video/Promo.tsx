import type { CSSProperties, ReactNode } from 'react'
import { Cat, Logo, Paw } from '@/components/ui'
import type { CatMood, CatStage } from '@/domain/catGrowth'
import type { CostumeId } from '@/domain/costume'
import type { MascotId } from '@/domain/mascot'
import { sceneUrl } from '@/screens/chat/scenes'

/** [nama keyframes, mulai (detik), lama (detik), easing, fill, ulang] */
type Step = [string, number, number, string?, string?, (number | 'infinite')?]

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'

function play(...steps: Step[]): CSSProperties {
  return {
    animation: steps
      .map(
        ([name, start, length, ease = EASE, fill = 'both', count = 1]) =>
          `${name} ${length}s ${ease} ${start}s ${count} normal ${fill}`,
      )
      .join(', '),
  }
}

/** Satu shot: muncul dari fokus kabur, kamera mendorong pelan, lalu kabur lagi saat keluar. */
function Shot({
  start,
  end,
  children,
  className,
}: {
  start: number
  end: number
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={`shot ${className ?? ''}`}
      style={play(['on', start, end - start, 'linear', 'none'])}
    >
      <div
        className="camera"
        style={play(
          ['focusIn', start, 0.7],
          ['push', start, end - start, 'linear', 'none'],
          ['focusOut', end - 0.4, 0.4, 'ease-in', 'forwards'],
        )}
      >
        {children}
      </div>
    </section>
  )
}

/**
 * Pita cahaya biru, motif penyambung antar shot. `travel` melesat lewat lalu hilang, `draw` menggambar garis dan
 * menetap. Panjang lintasan dinormalkan (pathLength 1).
 */
function Ribbon({
  d,
  at,
  length,
  mode = 'travel',
  tone = 'blue',
  head = 0.3,
}: {
  d: string
  at: number
  length: number
  mode?: 'travel' | 'draw'
  tone?: 'blue' | 'gold'
  head?: number
}) {
  const style =
    mode === 'travel'
      ? ({
          '--from': head,
          '--to': -1,
          strokeDasharray: `${head} 2`,
          ...play(['dash', at, length, 'cubic-bezier(0.5, 0, 0.3, 1)']),
        } as CSSProperties)
      : ({
          '--from': 1,
          '--to': 0,
          strokeDasharray: '1 1',
          ...play(['dash', at, length]),
        } as CSSProperties)
  return (
    <svg className={`ribbon ${tone}`} viewBox="0 0 540 960" aria-hidden>
      <path className="ribbonGlow" d={d} pathLength={1} style={style} />
      <path className="ribbonCore" d={d} pathLength={1} style={style} />
    </svg>
  )
}

function Label({ at, text }: { at: number; text: string }) {
  return (
    <p className="label" style={play(['labelIn', at, 0.8])}>
      {text}
    </p>
  )
}

interface CatLook {
  mascot: MascotId
  stage: CatStage
  size: number
  mood?: CatMood
  costume?: CostumeId | null
}

/** Kucing yang mulutnya bergerak hanya selama suaranya diputar: dua kucing kembar yang bergantian tampil. */
function TalkCat({
  spans,
  mood = 'idle',
  costume = null,
  ...look
}: CatLook & { spans: [number, number][] }) {
  const cat = { ...look, mood, costume, label: '' }
  return (
    <span className="talk">
      <span style={play(...spans.map(([s, e]): Step => ['off', s, e - s, 'linear', 'none']))}>
        <Cat {...cat} />
      </span>
      <span
        className="talkOn"
        style={play(...spans.map(([s, e]): Step => ['on', s, e - s, 'linear', 'none']))}
      >
        <Cat {...cat} talking />
      </span>
    </span>
  )
}

const say = (at: number, length: number): [number, number] => [at, at + length]

/* ---------- 1. jejak paw menjadi Atum ---------- */
const PRINTS = [
  [120, 820, -20],
  [190, 735, 15],
  [150, 640, -15],
  [225, 560, 18],
] as const

function Intro() {
  return (
    <Shot start={0} end={3.0}>
      {PRINTS.map(([x, y, r], index) => (
        <span
          key={index}
          className="print"
          style={{
            left: x,
            top: y,
            rotate: `${r}deg`,
            ...play(['printOn', 0.25 + index * 0.2, 0.9]),
          }}
        >
          <Paw size={44} />
        </span>
      ))}
      <Ribbon d="M 150 900 C 200 760, 140 640, 240 560 S 300 420, 270 400" at={0.35} length={0.9} />
      <div className="burst" style={play(['burst', 1.15, 0.9, 'ease-out'])}>
        {Array.from({ length: 14 }, (_, index) => (
          <i key={index} style={{ rotate: `${index * (360 / 14)}deg` }} />
        ))}
      </div>
      <div className="hero" style={play(['reveal', 1.15, 0.9])}>
        <Cat mascot="atum" stage="remaja" mood="happy" size={300} label="" />
      </div>
      <div className="introLogo" style={play(['labelIn', 1.6, 0.8])}>
        <Logo size="lg" tone="white" />
      </div>
      <Ribbon d="M 150 690 L 390 690" at={1.9} length={0.6} mode="draw" head={1} />
    </Shot>
  )
}

/* ---------- 2. HP 3D dengan soal susun kalimat ---------- */
const TILES = [
  { jp: 'これ', w: 60, from: [138, 432], to: [20, 262], at: 4.6 },
  { jp: 'は', w: 44, from: [112, 372], to: [86, 262], at: 4.9 },
  { jp: '一', ruby: 'いち', w: 44, from: [60, 372], to: [136, 262], at: 5.2 },
  { jp: 'です', w: 60, from: [70, 432], to: [186, 262], at: 5.5 },
  { jp: 'か', w: 44, from: [216, 372], to: [252, 262], at: 5.8 },
] as const
const DECOYS = [
  { jp: '三', ruby: 'さん', w: 44, at: [164, 372] },
  { jp: 'と', w: 44, at: [206, 432] },
] as const

function Tile({
  jp,
  ruby,
  w,
  style,
}: {
  jp: string
  ruby?: string
  w: number
  style: CSSProperties
}) {
  return (
    <span className="tile" style={{ width: w, ...style }} lang="ja">
      {ruby && <small>{ruby}</small>}
      {jp}
    </span>
  )
}

function Lesson() {
  return (
    <Shot start={3.0} end={8.2}>
      <Label at={3.3} text="5 minutes a day" />
      <div className="rig3d">
        <div className="phone" style={play(['orbit', 3.0, 5.2, 'cubic-bezier(0.45, 0, 0.25, 1)'])}>
          <div className="screen">
            <div className="bar">
              <span className="close">×</span>
              <span className="track">
                <span className="fill" style={play(['fill', 6.3, 0.5])} />
              </span>
            </div>
            <h3 className="qTitle">Translate this sentence</h3>
            <div className="prompt">
              <TalkCat mascot="atum" stage="anak" size={62} spans={[say(6.55, 1.24)]} />
              <span className="promptBubble">Is this one?</span>
            </div>
            <span className="line" style={{ top: 252 }} />
            <span className="line" style={{ top: 312 }} />
            {TILES.map((tile) => (
              <span
                key={`ghost-${tile.jp}`}
                className="ghost"
                style={{ left: tile.from[0], top: tile.from[1], width: tile.w }}
              />
            ))}
            {DECOYS.map((tile) => (
              <Tile
                key={tile.jp}
                jp={tile.jp}
                ruby={'ruby' in tile ? tile.ruby : undefined}
                w={tile.w}
                style={{ left: tile.at[0], top: tile.at[1] }}
              />
            ))}
            {TILES.map((tile, index) => (
              <Tile
                key={tile.jp}
                jp={tile.jp}
                ruby={'ruby' in tile ? tile.ruby : undefined}
                w={tile.w}
                style={
                  {
                    left: 0,
                    top: 0,
                    '--fx': `${tile.from[0]}px`,
                    '--fy': `${tile.from[1]}px`,
                    '--tx': `${tile.to[0]}px`,
                    '--ty': `${tile.to[1]}px`,
                    ...play(
                      ['fly', tile.at, 0.34],
                      ['tileWin', 6.35 + index * 0.06, 0.45, 'ease-out', 'forwards'],
                    ),
                  } as CSSProperties
                }
              />
            ))}
            <span
              className="check"
              style={play(['ready', 5.85, 0.2], ['press', 6.15, 0.15, 'ease-out', 'none'])}
            >
              Check
            </span>
            <div className="sheet" style={play(['sheetUp', 6.3, 0.35])}>
              <div className="sheetHead">
                <span className="tick">✓</span>
                <b>Nice!</b>
                <span className="xp" style={play(['pop', 6.7, 0.3])}>
                  +10 XP
                </span>
              </div>
              <p lang="ja">これは一ですか。</p>
              <span className="go">Continue</span>
            </div>
          </div>
          <svg className="phoneEdge" viewBox="0 0 340 680" aria-hidden>
            <rect
              x="2"
              y="2"
              width="336"
              height="676"
              rx="46"
              pathLength={1}
              style={{ '--from': 1, '--to': 0, ...play(['dash', 3.35, 1.0]) } as CSSProperties}
            />
          </svg>
        </div>
      </div>
    </Shot>
  )
}

/* ---------- 3. streak ---------- */
const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

function Streak() {
  return (
    <Shot start={8.2} end={11.2}>
      <Label at={8.4} text="One paw at a time" />
      <div className="streakPaw" style={play(['reveal', 8.3, 0.9])}>
        <Paw size={190} />
      </div>
      <div className="streakNum">
        <span
          className="count"
          style={play(
            ['count', 8.5, 1.55, 'cubic-bezier(0.3, 0, 0.2, 1)'],
            ['thump', 10.05, 0.35, 'ease-out', 'none'],
          )}
        />
        <small>day streak</small>
      </div>
      <div className="days">
        {DAYS.map((day, index) => (
          <span key={index} className="day">
            <i style={play(['dayOn', 9.55 + index * 0.08, 0.3])} />
            {day}
          </span>
        ))}
      </div>
      <Ribbon
        d="M -20 820 C 120 760, 200 820, 300 780 S 470 700, 560 740"
        at={8.3}
        length={1.2}
        tone="gold"
      />
    </Shot>
  )
}

/* ---------- 4. ngobrol dengan Miko ---------- */
const BARS = 46

function Chat() {
  const windows: [number, number][] = [say(14.3, 2.25), say(16.75, 1.09)]
  return (
    <Shot start={11.2} end={18.0}>
      <Label at={11.4} text="Real conversations" />
      <div className="call" style={play(['cardIn', 11.25, 0.9])}>
        <div className="callHead">
          <span className="live" />
          Chat with Miko
          <span className="time">0:12</span>
        </div>
        <div className="callStage">
          <img className="callBg" src={sceneUrl('jalan')} alt="" />
          <div className="callMiko">
            <TalkCat mascot="miko" stage="remaja" size={220} spans={[windows[0]!]} />
          </div>
          <div className="callAtum" style={play(['walkIn', 11.6, 1.0])}>
            <TalkCat mascot="atum" stage="remaja" size={220} spans={[windows[1]!]} />
          </div>
          <div className="bubble left" style={play(['pop', 14.2, 0.4])}>
            <p lang="ja">いっしょに えいがを 見ませんか？</p>
            <span>Want to watch a movie together?</span>
          </div>
          <div className="bubble right" style={play(['pop', 16.65, 0.4])}>
            <p lang="ja">ええ、いいですね！</p>
            <span>Sure, sounds great!</span>
          </div>
        </div>
      </div>
      <div className="wave">
        {Array.from({ length: BARS }, (_, index) => {
          const speed = 0.16 + ((index * 37) % 11) / 60
          return (
            <i
              key={index}
              style={play(
                ...windows.map(([s, e]): Step => [
                  'bar',
                  s + (index % 5) * 0.02,
                  speed,
                  'ease-in-out',
                  'none',
                  Math.max(1, Math.floor((e - s) / speed)),
                ]),
              )}
            />
          )
        })}
      </div>
      <Ribbon d="M 20 840 L 520 840" at={11.6} length={0.9} mode="draw" />
    </Shot>
  )
}

/* ---------- 5. kucing tumbuh ---------- */
const STAGES: { stage: CatStage; at: number }[] = [
  { stage: 'bayi', at: 18.15 },
  { stage: 'anak', at: 18.65 },
  { stage: 'remaja', at: 19.15 },
  { stage: 'muda', at: 19.65 },
  { stage: 'dewasa', at: 20.15 },
]

function Grow() {
  return (
    <Shot start={18.0} end={21.0}>
      <Label at={18.2} text="Your cat grows with you" />
      <svg className="ring" viewBox="0 0 400 400" aria-hidden>
        <circle className="ringTrack" cx="200" cy="200" r="180" />
        <circle
          className="ringFill"
          cx="200"
          cy="200"
          r="180"
          pathLength={1}
          style={
            {
              '--from': 1,
              '--to': 0.02,
              ...play(['dash', 18.2, 2.1, 'cubic-bezier(0.4, 0, 0.2, 1)']),
            } as CSSProperties
          }
        />
      </svg>
      {STAGES.map((item, index) => {
        const next = STAGES[index + 1]
        return (
          <div
            key={item.stage}
            className="growCat"
            style={play(
              ['morph', item.at, 0.4],
              ...(next ? [['vanish', next.at, 0.01, 'linear', 'forwards'] as Step] : []),
            )}
          >
            <Cat
              mascot="atum"
              stage={item.stage}
              mood={next ? 'happy' : 'cheer'}
              size={300}
              label=""
            />
          </div>
        )
      })}
      <div className="level">
        Lv{' '}
        <span
          className="count lv"
          style={play(['countLv', 18.15, 2.1, 'cubic-bezier(0.4, 0, 0.2, 1)'])}
        />
      </div>
    </Shot>
  )
}

/* ---------- 6. semua jalur ---------- */
const NODES = [
  { glyph: 'あ', label: 'Hiragana', x: 80, y: 360, at: 21.4, tone: 'ai' },
  { glyph: 'ア', label: 'Katakana', x: 175, y: 260, at: 21.95, tone: 'fuji' },
  { glyph: '漢', label: 'Kanji', x: 270, y: 220, at: 22.45, tone: 'beni' },
  { glyph: '語', label: 'Words', x: 365, y: 260, at: 22.75, tone: 'koke' },
  { glyph: '話', label: 'Chat', x: 460, y: 360, at: 23.0, tone: 'yama' },
]

function Paths() {
  return (
    <Shot start={21.0} end={24.6}>
      <Ribbon d="M 270 980 L 270 700" at={21.0} length={0.4} head={0.6} />
      {NODES.map((node) => (
        <Ribbon
          key={node.label}
          d={`M 270 700 C 270 560, ${node.x} 560, ${node.x} ${node.y + 46}`}
          at={node.at - 0.35}
          length={0.4}
          mode="draw"
        />
      ))}
      {NODES.map((node) => (
        <div
          key={node.glyph}
          className={`node ${node.tone}`}
          style={{ left: node.x - 46, top: node.y - 46, ...play(['nodeOn', node.at, 0.5]) }}
        >
          <b lang="ja">{node.glyph}</b>
          <span>{node.label}</span>
        </div>
      ))}
      <p className="pathText" style={play(['labelIn', 23.1, 0.8])}>
        All on one path
      </p>
      <div className="pathCat" style={play(['reveal', 22.2, 0.8])}>
        <Cat mascot="atum" stage="remaja" mood="cheer" size={210} label="" />
      </div>
    </Shot>
  )
}

/* ---------- 7. tagline ---------- */
function Daily() {
  return (
    <Shot start={24.6} end={27.0}>
      <h2
        className="big"
        style={play(['bigIn', 24.8, 0.8], ['bigOut', 25.5, 0.35, 'ease-in', 'forwards'])}
      >
        Every day.
      </h2>
      <h2 className="big" style={play(['bigIn', 25.7, 0.8])}>
        A little at a time.
      </h2>
      <Ribbon d="M 70 540 L 470 540" at={25.8} length={0.7} mode="draw" />
      <p className="jpLine" lang="ja" style={play(['labelIn', 26.2, 0.7])}>
        まいにち、すこしずつ
      </p>
    </Shot>
  )
}

/* ---------- 8. logo ---------- */
function Finale() {
  return (
    <Shot start={27.0} end={32.5} className="finale">
      <div className="burst big" style={play(['burst', 27.0, 1.1, 'ease-out'])}>
        {Array.from({ length: 18 }, (_, index) => (
          <i key={index} style={{ rotate: `${index * 20}deg` }} />
        ))}
      </div>
      <div
        className="collapse"
        style={play(['collapse', 31.2, 0.6, 'cubic-bezier(0.6, 0, 0.8, 0.2)', 'forwards'])}
      >
        <div className="finaleCat" style={play(['reveal', 27.05, 1.0])}>
          <TalkCat mascot="atum" stage="remaja" size={260} spans={[say(27.4, 1.45)]} />
        </div>
        <div className="finaleLogo" style={play(['labelIn', 27.5, 0.9])}>
          <Logo size="lg" tone="white" />
        </div>
        <p className="free" style={play(['labelIn', 29.1, 0.8])}>
          Free. No subscription.
        </p>
        <span className="url" style={play(['labelIn', 29.6, 0.8])}>
          atumu.vercel.app
        </span>
      </div>
      <span className="dot" style={play(['dotOn', 31.6, 0.9, 'ease-out', 'forwards'])} />
    </Shot>
  )
}

export function Promo() {
  return (
    <main className="stage">
      <div className="sky" style={play(['drift', 0, 32.5, 'linear', 'both'])} />
      <Intro />
      <Lesson />
      <Streak />
      <Chat />
      <Grow />
      <Paths />
      <Daily />
      <Finale />
      <div className="vignette" />
    </main>
  )
}

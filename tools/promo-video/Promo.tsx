import type { CSSProperties, ReactNode } from 'react'
import { Button, Cat, ChoiceButton, Icon, PAW_PAD, PAW_TOES, Paw } from '@/components/ui'
import type { CatMood, CatStage } from '@/domain/catGrowth'
import { DEFAULT_LOOK, type CatLook } from '@/domain/catLook'
import type { CostumeId } from '@/domain/costume'
import type { MascotId } from '@/domain/mascot'
import chat from '@/screens/chat/Chat.module.css'
import { sceneUrl } from '@/screens/chat/scenes'
import map from '@/screens/home/PawMap.module.css'

/** [nama keyframes, mulai (detik), lama (detik), easing, fill, ulang] */
type Step = [string, number, number, string?, string?, (number | 'infinite')?]

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'
const SPRING = 'cubic-bezier(0.34, 1.4, 0.64, 1)'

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

/** Satu shot: masuk dari fokus kabur, kamera mendorong pelan, lalu memudar saat keluar. */
function Shot({ start, end, children }: { start: number; end: number; children: ReactNode }) {
  return (
    <section className="shot" style={play(['on', start, end - start, 'linear', 'none'])}>
      <div
        className="camera"
        style={play(
          ['focusIn', start, 0.6],
          ['push', start, end - start, 'linear', 'none'],
          ['focusOut', end - 0.35, 0.35, 'ease-in', 'forwards'],
        )}
      >
        {children}
      </div>
    </section>
  )
}

/** Tampil hanya selama [from, to). */
function During({
  from,
  to,
  steps = [],
  className,
  style,
  children,
}: {
  from: number
  to: number
  steps?: Step[]
  className?: string
  style?: CSSProperties
  children: ReactNode
}) {
  return (
    <div
      className={`during ${className ?? ''}`}
      style={{ ...style, ...play(['on', from, to - from, 'linear', 'none'], ...steps) }}
    >
      {children}
    </div>
  )
}

/** Tampilan yang berganti di detik tertentu: [mulai, isi], yang terakhir bertahan sampai `end`. */
function Swap({
  end,
  phases,
  className = 'swap',
  style,
}: {
  end: number
  phases: [number, ReactNode][]
  className?: string
  style?: CSSProperties
}) {
  return (
    <div className={className} style={style}>
      {phases.map(([from, node], index) => (
        <During key={index} from={from} to={phases[index + 1]?.[0] ?? end}>
          {node}
        </During>
      ))}
    </div>
  )
}

/** Jari yang mengetuk layar: muncul, menekan, lalu riak. */
function Tap({ x, y, at }: { x: number; y: number; at: number }) {
  return (
    <span
      className="tap"
      style={{
        left: x,
        top: y,
        ...play(
          ['tapIn', at - 0.2, 0.18],
          ['tapPress', at, 0.18, 'ease-out', 'none'],
          ['tapOut', at + 0.14, 0.18, 'ease-in', 'forwards'],
        ),
      }}
    >
      <i style={play(['ripple', at, 0.5, 'ease-out'])} />
    </span>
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

/** Bilah progres pemutar pelajaran: isian naik dan berkilau di setiap jawaban benar. */
function Progress({ steps }: { steps: [number, number][] }) {
  const [first, ...rest] = steps
  return (
    <div className="pBar">
      <span className="pClose">
        <Icon name="close" size={24} strokeWidth={2.6} />
      </span>
      <span className="pTrack">
        <span
          className="pFill"
          style={
            {
              width: `${first![1]}%`,
              ...play(
                ...rest.map(([at], index): Step => [`grow${index}`, at, 0.45, SPRING, 'forwards']),
              ),
              ...Object.fromEntries(rest.map(([, value], index) => [`--w${index}`, `${value}%`])),
              '--w-1': `${first![1]}%`,
            } as CSSProperties
          }
        >
          {rest.map(([at], index) => (
            <i key={index} style={play(['shine', at + 0.1, 0.6, 'ease-out', 'none'])} />
          ))}
        </span>
      </span>
    </div>
  )
}

/** Lembar umpan balik hijau dengan tombol Continue. */
function Sheet({ at, title, line, go }: { at: number; title: string; line: string; go: number }) {
  return (
    <div
      className="sheet"
      style={play(
        ['sheetUp', at, 0.4, SPRING],
        ['sheetDown', go + 0.15, 0.25, 'ease-in', 'forwards'],
      )}
    >
      <div className="sheetHead">
        <span className="tick">
          <Icon name="check" size={22} strokeWidth={3.2} />
        </span>
        <b>{title}</b>
        <span className="xp" style={play(['pop', at + 0.35, 0.35, SPRING])}>
          +10 XP
        </span>
      </div>
      <p lang="ja">{line}</p>
      <Button variant="success" block>
        Lanjut
      </Button>
    </div>
  )
}

/** Isi layar soal: masuk dari kanan, keluar ke kiri. */
function Screen({ from, to, children }: { from: number; to: number; children: ReactNode }) {
  return (
    <div
      className="qScreen"
      style={play(
        ['on', from, to - from, 'linear', 'none'],
        ['slideIn', from, 0.35],
        ['slideOut', to - 0.25, 0.25, 'ease-in', 'forwards'],
      )}
    >
      {children}
    </div>
  )
}

function Phone({ children }: { children: ReactNode }) {
  return (
    <div className="phone">
      <div className="screen">
        {/* iPhone dengan Dynamic Island: bilah status di kiri dan kanan pulau, isi app mulai di bawahnya. */}
        <div className="statusBar">
          <span className="clock">9:41</span>
          <span className="island" />
          <span className="statusIcons" aria-hidden>
            <span className="signal">
              <i />
              <i />
              <i />
              <i />
            </span>
            <span className="battery" />
          </span>
        </div>
        <div className="screenBody">{children}</div>
        <span className="homeBar" />
      </div>
    </div>
  )
}

/* ---------- 0. bar jalur belajar, tetap di atas selama simulasi ---------- */
const SECTIONS = [
  { label: 'Belajar', at: 11.6 },
  { label: 'Huruf', at: 18.4 },
  { label: 'Kata', at: 21.6 },
  { label: 'Ngobrol', at: 24.8 },
]
const SECTIONS_END = 31.6

function SectionBar() {
  return (
    <nav
      className="sections"
      style={play(
        ['on', 11.6, SECTIONS_END - 11.6, 'linear', 'none'],
        ['labelIn', 11.6, 0.5],
        ['fadeOut', SECTIONS_END - 0.35, 0.35, 'ease-in', 'forwards'],
      )}
    >
      {SECTIONS.map((section, index) => {
        const end = SECTIONS[index + 1]?.at ?? SECTIONS_END
        return (
          <span key={section.label} className="chip">
            {section.label}
            <span
              className="chipOn"
              style={play(
                ['on', section.at, end - section.at, 'linear', 'none'],
                ['chipIn', section.at, 0.35, SPRING],
              )}
            >
              {section.label}
            </span>
          </span>
        )
      })}
    </nav>
  )
}

/* ---------- 1. jejak paw menjadi atum ---------- */
const PRINTS = [
  [232, 880, -12],
  [292, 800, 12],
  [228, 720, -12],
  [290, 640, 12],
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
            ...play(['printOn', 0.2 + index * 0.15, 0.8]),
          }}
        >
          <Paw size={38} />
        </span>
      ))}
      <div className="introPaw" style={play(['stamp', 0.95, 0.6, SPRING])}>
        <Paw size={170} />
      </div>
      <span className="ring" style={play(['ringOut', 1.05, 0.7, 'ease-out'])} />
      <div className="wordmark introWord" style={play(['wordIn', 1.3, 0.6])}>
        atum
      </div>
      <div className="introCat" style={play(['hopIn', 1.7, 0.7, SPRING])}>
        <Cat mascot="atum" stage="remaja" mood="happy" size={230} label="" />
      </div>
    </Shot>
  )
}

/* ---------- 2. empat kucing, gaya masing-masing ---------- */
// Jam tiap kucing digeser supaya gerak khasnya (kepalan Atum, kantuk Miko, loncat Ace, gosok kepala Mochi) jatuh di shot ini.
const CREW: { mascot: MascotId; name: string; trait: string; clock: number; tone: string }[] = [
  { mascot: 'atum', name: 'Atum', trait: 'Hardworking', clock: 0.58, tone: 'ai' },
  { mascot: 'miko', name: 'Miko', trait: 'Lazy', clock: -0.05, tone: 'kaki' },
  { mascot: 'ace', name: 'Ace', trait: 'Energetic', clock: 0.6, tone: 'koke' },
  { mascot: 'mochi', name: 'Mochi', trait: 'Clingy', clock: 1.0, tone: 'momo' },
]

// Buat kucing sendiri: satu kucing berganti corak, warna, mata, dan bentuk di tiap kartu.
const LOOKS: { look: CatLook; label: string; tone: string }[] = [
  { look: { ...DEFAULT_LOOK, pattern: 'tabby', color: 'abu' }, label: 'Belang macan', tone: 'ai' },
  {
    look: { ...DEFAULT_LOOK, pattern: 'telon', color: 'oranye', eyes: 'hijau', ears: 'lipat' },
    label: 'Telon',
    tone: 'kaki',
  },
  {
    look: { ...DEFAULT_LOOK, pattern: 'tuxedo', color: 'hitam', eyes: 'emas', coat: 'panjang' },
    label: 'Tuksedo',
    tone: 'koke',
  },
  {
    look: { ...DEFAULT_LOOK, pattern: 'siam', color: 'cokelat', eyes: 'biru' },
    label: 'Siam',
    tone: 'momo',
  },
]

function Crew() {
  return (
    <Shot start={3.0} end={6.9}>
      <h2 className="title" style={play(['labelIn', 3.05, 0.6])}>
        Bikin <em>kucingmu</em> sendiri
      </h2>
      {LOOKS.map((entry, index) => (
        <div
          key={entry.label}
          className={`crewCard ${entry.tone}`}
          style={{
            left: index % 2 ? 282 : 34,
            top: index < 2 ? 210 : 560,
            ...play(['dropIn', 3.15 + index * 0.12, 0.6, SPRING]),
          }}
        >
          <div className="crewCat" data-clock={CREW[index]?.clock ?? 0}>
            <Cat
              mascot={CREW[index]?.mascot}
              look={entry.look}
              stage="remaja"
              mood="idle"
              size={200}
              label=""
            />
          </div>
          <b>{entry.label}</b>
          <span className="trait">{['Rajin', 'Mager', 'Lincah', 'Manja'][index]}</span>
        </div>
      ))}
    </Shot>
  )
}

/* ---------- 3. perjalanan paw ---------- */
type ToeState = 'done' | 'current' | 'locked'
const TOE_CLASS: Record<ToeState, string | undefined> = {
  done: map.toeDone,
  current: map.toeCurrent,
  locked: map.toeLocked,
}

function Toe({ index, state }: { index: number; state: ToeState }) {
  return (
    <span className={`${map.toe} ${map[`j${index + 1}`]} ${TOE_CLASS[state]}`}>
      {state === 'current' && <Icon name="book" size={24} />}
      {state === 'locked' && <Icon name="lock" size={22} />}
    </span>
  )
}

function Pad({ state }: { state: ToeState }) {
  const cls = state === 'done' ? map.padDone : state === 'locked' ? map.padLocked : ''
  return (
    <span className={`${map.pad} ${cls}`}>
      <svg
        className={map.padShape}
        viewBox="12.5 30 39 27.8"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path d={PAW_PAD} />
      </svg>
      <Icon name={state === 'done' ? 'crown' : state === 'locked' ? 'lock' : 'review'} size={26} />
      <span className={map.padName}>{state === 'done' ? 'Lulus!' : 'Ulangan unit'}</span>
    </span>
  )
}

const JOURNEY_END = 11.6
// [detik ketuk, jari] — tiap jari menyala emas setelah diketuk, lalu bantalan ulangan unit.
const TOE_TAPS = [7.9, 8.3, 8.7]
const PAD_TAP = 9.2
const TOE_POINTS = [
  { x: 82, y: 94 },
  { x: 141, y: 40 },
  { x: 217, y: 40 },
  { x: 276, y: 94 },
]

function Journey() {
  const toePhases = (index: number): [number, ReactNode][] => {
    if (index === 0) return [[6.9, <Toe index={0} state="done" />]]
    const tap = TOE_TAPS[index - 1]!
    const opens = index === 1 ? 6.9 : TOE_TAPS[index - 2]! + 0.15
    const phases: [number, ReactNode][] = []
    if (opens > 6.9) phases.push([6.9, <Toe index={index} state="locked" />])
    phases.push([opens, <Toe index={index} state="current" />])
    phases.push([tap + 0.15, <Toe index={index} state="done" />])
    return phases
  }
  return (
    <Shot start={6.9} end={JOURNEY_END}>
      <h2 className="title" style={play(['labelIn', 6.95, 0.6])}>
        Selangkah demi <em>selangkah</em>
      </h2>
      <div className="mapWrap" data-tahap="1">
        <Swap
          end={JOURNEY_END}
          phases={[
            [
              6.9,
              <div className="unitCard">
                <span>
                  <small>Tahap 1 · Unit 1</small>
                  <b>Makan dan Minum</b>
                </span>
                <Icon name="book" size={22} />
              </div>,
            ],
            [
              PAD_TAP + 0.2,
              <div className="unitCard unitDone">
                <span>
                  <small>Tahap 1 · Unit 1</small>
                  <b>Makan dan Minum</b>
                </span>
                <Icon name="crown" size={22} />
              </div>,
            ],
          ]}
        />
        <section className={`${map.paw} mapPaw`}>
          {[0, 1, 2, 3].map((index) => (
            <Swap key={index} end={JOURNEY_END} phases={toePhases(index)} className="contents" />
          ))}
          <Swap
            end={JOURNEY_END}
            className="contents"
            phases={[
              [6.9, <Pad state="locked" />],
              [TOE_TAPS[2]! + 0.15, <Pad state="current" />],
              [PAD_TAP + 0.15, <Pad state="done" />],
            ]}
          />
          <div className={map.mapCat}>
            <Cat mascot="atum" stage="anak" mood="happy" size="100%" label="" />
          </div>
          {TOE_TAPS.map((at, index) => (
            <Tap key={at} x={TOE_POINTS[index + 1]!.x} y={TOE_POINTS[index + 1]!.y} at={at} />
          ))}
          <Tap x={180} y={175} at={PAD_TAP} />
          <span className="padBurst" style={play(['ringOut', PAD_TAP + 0.15, 0.7, 'ease-out'])} />
        </section>
      </div>
      <div className="callouts">
        <span style={play(['pop', 8.0, 0.4, SPRING])}>
          <Icon name="book" size={18} /> 4 pelajaran
        </span>
        <span style={play(['pop', 9.35, 0.4, SPRING])}>
          <Icon name="crown" size={18} /> Ulangan unit
        </span>
      </div>
      <div className="cities">
        {[
          ['福岡', 'Fukuoka', 'Mulai dari nol'],
          ['広島', 'Hiroshima', 'Dasar'],
          ['岡山', 'Okayama', 'Dasar lanjut'],
        ].map(([kanji, name, level], index) => (
          <span
            key={name}
            className="city"
            style={play(['dropIn', 10.0 + index * 0.18, 0.5, SPRING])}
          >
            <b lang="ja">{kanji}</b>
            {name}
            <small>{level}</small>
          </span>
        ))}
      </div>
    </Shot>
  )
}

/* ---------- 4. Learn: arti kalimat, lalu susun kalimat ---------- */
const TILES = [
  { jp: 'これ', w: 66, from: [150, 452], to: [22, 238], at: 15.0 },
  { jp: 'は', w: 48, from: [120, 392], to: [94, 238], at: 15.3 },
  { jp: '一', ruby: 'いち', w: 48, from: [60, 392], to: [148, 238], at: 15.6 },
  { jp: 'です', w: 66, from: [76, 452], to: [202, 238], at: 15.9 },
  { jp: 'か', w: 48, from: [240, 392], to: [274, 238], at: 16.2 },
] as const
const DECOYS = [
  { jp: '三', ruby: 'さん', w: 48, at: [180, 392] },
  { jp: 'と', w: 48, at: [228, 452] },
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

function Speaker({ text, ja, cat }: { text: string; ja?: boolean; cat: ReactNode }) {
  return (
    <div className="speaker">
      {cat}
      <span className="speech" lang={ja ? 'ja' : undefined}>
        {text}
      </span>
    </div>
  )
}

const CHOICES_Q1 = ['Itu adalah buku.', 'Ini adalah buku.', 'Ini adalah tas.']

function Learn() {
  const end = 18.4
  return (
    <Shot start={11.6} end={end}>
      <Phone>
        <Progress
          steps={[
            [11.6, 25],
            [13.55, 33],
            [16.65, 42],
          ]}
        />
        <span className="combo" style={play(['pop', 16.75, 0.4, SPRING])}>
          Combo x2
        </span>

        <Screen from={11.75} to={14.45}>
          <h3 className="qTitle">Apa artinya?</h3>
          <Speaker
            ja
            text="これは ほんです。"
            cat={<Cat mascot="atum" stage="anak" size={78} label="" />}
          />
          <div className="choices">
            {CHOICES_Q1.map((choice, index) => (
              <Swap
                key={choice}
                end={14.45}
                className="swap"
                phases={[
                  [11.75, <ChoiceButton shortcut={index + 1}>{choice}</ChoiceButton>],
                  ...(index === 1
                    ? ([
                        [
                          13.0,
                          <ChoiceButton shortcut={2} state="selected">
                            {choice}
                          </ChoiceButton>,
                        ],
                        [13.5, <ChoiceButton state="correct">{choice}</ChoiceButton>],
                      ] as [number, ReactNode][])
                    : ([[13.5, <ChoiceButton state="disabled">{choice}</ChoiceButton>]] as [
                        number,
                        ReactNode,
                      ][])),
                ]}
              />
            ))}
          </div>
          <div className="foot">
            <Swap
              end={14.45}
              phases={[
                [
                  11.75,
                  <Button block disabled>
                    Periksa
                  </Button>,
                ],
                [13.0, <Button block>Periksa</Button>],
              ]}
            />
          </div>
          <Tap x={180} y={372} at={13.0} />
          <Tap x={180} y={653} at={13.4} />
          <Sheet at={13.5} title="Mantap!" line="これは ほんです。" go={14.25} />
          <Tap x={180} y={653} at={14.2} />
        </Screen>

        <Screen from={14.45} to={end + 0.4}>
          <h3 className="qTitle">Terjemahkan kalimat ini</h3>
          <Speaker
            text="Apakah ini satu?"
            cat={<TalkCat mascot="atum" stage="anak" size={78} spans={[say(16.85, 1.24)]} />}
          />
          <span className="line" style={{ top: 292 }} />
          <span className="line" style={{ top: 354 }} />
          {TILES.map((tile) => (
            <span
              key={`g-${tile.jp}`}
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
                    ['fly', tile.at + 0.05, 0.32],
                    ['tileWin', 16.6 + index * 0.06, 0.45, 'ease-out', 'forwards'],
                  ),
                } as CSSProperties
              }
            />
          ))}
          {TILES.map((tile) => (
            <Tap
              key={`t-${tile.jp}`}
              x={tile.from[0] + tile.w / 2}
              y={tile.from[1] + 24}
              at={tile.at}
            />
          ))}
          <div className="foot">
            <Swap
              end={end + 0.4}
              phases={[
                [
                  14.45,
                  <Button block disabled>
                    Periksa
                  </Button>,
                ],
                [16.25, <Button block>Periksa</Button>],
              ]}
            />
          </div>
          <Tap x={180} y={653} at={16.5} />
          <Sheet at={16.6} title="Keren!" line="これは 一ですか。" go={30} />
        </Screen>
      </Phone>
    </Shot>
  )
}

/* ---------- 5. Kana: menulis あ mengikuti urutan goresan ---------- */
// Goresan あ dari KanjiVG (CC BY-SA 3.0), viewBox 109.
const STROKES_A = [
  'M31.01,33c0.88,0.88,2.75,1.82,5.25,1.75c8.62-0.25,20-2.12,29.5-4.25c1.51-0.34,4.62-0.88,6.62-0.5',
  'M49.76,17.62c0.88,1,1.82,3.26,1.38,5.25c-3.75,16.75-6.25,38.13-5.13,53.63c0.41,5.7,1.88,10.88,3.38,13.62',
  'M65.63,44.12c0.75,1.12,1.16,4.39,0.5,6.12c-4.62,12.26-11.24,23.76-25.37,35.76c-6.86,5.83-15.88,3.75-16.25-8.38c-0.34-10.87,13.38-23.12,32.38-26.74c12.42-2.37,27,1.38,30.5,12.75c4.05,13.18-3.76,26.37-20.88,30.49',
]
const STROKE_TIMES: [number, number][] = [
  [18.95, 0.4],
  [19.45, 0.45],
  [20.0, 0.75],
]
const BOARD = 290
const scalePath = (d: string, k: number) =>
  d.replace(/-?\d+(\.\d+)?/g, (n) => (Number(n) * k).toFixed(2))

function Kana() {
  const k = BOARD / 109
  return (
    <Shot start={18.4} end={21.6}>
      <Phone>
        <Progress
          steps={[
            [18.4, 58],
            [20.85, 67],
          ]}
        />
        <Screen from={18.5} to={22}>
          <h3 className="qTitle">Tulis huruf ini</h3>
          <p className="hint">Mulai dari titik biru, ikuti garis putus-putus.</p>
          <div className="board">
            <svg viewBox="0 0 109 109" aria-hidden>
              <path className="cross" d="M54.5 4V105M4 54.5H105" />
              {STROKES_A.map((d) => (
                <path key={`g-${d}`} className="guide" d={d} />
              ))}
              {STROKES_A.map((d, index) => (
                <path
                  key={d}
                  className="ink"
                  d={d}
                  pathLength={1}
                  style={
                    {
                      '--from': 1,
                      '--to': 0,
                      ...play(
                        ['dash', STROKE_TIMES[index]![0], STROKE_TIMES[index]![1], 'linear'],
                        ['inkOk', 20.8, 0.3],
                      ),
                    } as CSSProperties
                  }
                />
              ))}
            </svg>
            {STROKES_A.map((d, index) => {
              const [at, length] = STROKE_TIMES[index]!
              return (
                <span
                  key={`f-${d}`}
                  className="pen"
                  style={
                    {
                      offsetPath: `path('${scalePath(d, k)}')`,
                      ...play(
                        ['penOn', at - 0.15, length + 0.3, 'linear', 'none'],
                        ['penMove', at, length, 'linear'],
                      ),
                    } as CSSProperties
                  }
                />
              )
            })}
          </div>
          <Sheet at={20.85} title="Sip!" line="あ · a" go={30} />
        </Screen>
      </Phone>
      <div className="stickers">
        {[
          ['あ', 'Hiragana', 'ai'],
          ['ア', 'Katakana', 'fuji'],
          ['漢', 'Kanji', 'beni'],
        ].map(([glyph, label, tone], index) => (
          <span
            key={glyph}
            className={`sticker ${tone}`}
            style={play(['dropIn', 19.0 + index * 0.25, 0.5, SPRING])}
          >
            <b lang="ja">{glyph}</b>
            {label}
          </span>
        ))}
      </div>
    </Shot>
  )
}

/* ---------- 6. Words: kartu bergambar ---------- */
const WORD_CHOICES = ['いぬ', 'ねこ', 'すし']

function Words() {
  return (
    <Shot start={21.6} end={24.8}>
      <Phone>
        <Progress
          steps={[
            [21.6, 40],
            [23.05, 50],
          ]}
        />
        <Screen from={21.7} to={25.2}>
          <h3 className="qTitle">Which Japanese word is it?</h3>
          <div className="flip">
            <div className="flipInner" style={play(['flip', 23.05, 0.6, SPRING])}>
              <div className="face front">
                <span className="emoji">🐱</span>
              </div>
              <div className="face back">
                <small>neko</small>
                <b lang="ja">ねこ</b>
                <span>cat</span>
              </div>
            </div>
          </div>
          <div className="choices words">
            {WORD_CHOICES.map((choice, index) => (
              <Swap
                key={choice}
                end={25.2}
                className="swap"
                phases={[
                  [
                    21.7,
                    <ChoiceButton align="center" lang="ja" shortcut={index + 1}>
                      {choice}
                    </ChoiceButton>,
                  ],
                  ...(index === 1
                    ? ([
                        [
                          22.5,
                          <ChoiceButton align="center" lang="ja" shortcut={2} state="selected">
                            {choice}
                          </ChoiceButton>,
                        ],
                        [
                          23.0,
                          <ChoiceButton align="center" lang="ja" state="correct">
                            {choice}
                          </ChoiceButton>,
                        ],
                      ] as [number, ReactNode][])
                    : ([
                        [
                          23.0,
                          <ChoiceButton align="center" lang="ja" state="disabled">
                            {choice}
                          </ChoiceButton>,
                        ],
                      ] as [number, ReactNode][])),
                ]}
              />
            ))}
          </div>
          <div className="foot">
            <Swap
              end={25.2}
              phases={[
                [
                  21.7,
                  <Button block disabled>
                    Periksa
                  </Button>,
                ],
                [22.5, <Button block>Periksa</Button>],
              ]}
            />
          </div>
          <Tap x={180} y={463} at={22.5} />
          <Tap x={180} y={653} at={22.9} />
          <Sheet at={23.1} title="Betul!" line="ねこ · neko · kucing" go={30} />
        </Screen>
      </Phone>
    </Shot>
  )
}

/* ---------- 7. Chat: ngobrol dengan Miko ---------- */
const REPLIES = ['いいえ、ちがいます。', 'ええ、いいですね！', 'はい、そうです。']
const MIKO_LINE = say(26.4, 2.25)
const ATUM_LINE = say(29.5, 1.09)

function ChatSim() {
  const end = SECTIONS_END
  return (
    <Shot start={24.8} end={end}>
      <Phone>
        <div className="chatStage">
          <img className="chatBg" src={sceneUrl('jalan')} alt="" />
          <div className="chatTop">
            <span className={chat.round}>
              <Icon name="close" size={22} strokeWidth={2.6} />
            </span>
            <Swap
              end={end}
              className="swap dotsSlot"
              phases={[0, 1].map((done): [number, ReactNode] => [
                done ? 30.3 : 24.8,
                <ol className={chat.dots}>
                  {[0, 1, 2, 3, 4].map((position) => (
                    <li
                      key={position}
                      data-state={position < done ? 'done' : position === done ? 'now' : 'next'}
                    />
                  ))}
                </ol>,
              ])}
            />
            <span className={chat.round}>
              <Icon name="music" size={20} strokeWidth={2.2} />
            </span>
          </div>
          <div className="thread">
            <div className={chat.bubbleThem} style={play(['pop', 26.2, 0.4, SPRING])}>
              <span className="say">
                <Icon name="volume" size={20} />
              </span>
              <span className={chat.line} lang="ja">
                いっしょに えいがを 見ませんか？
              </span>
            </div>
            <div
              className={`${chat.bubbleMe} ${chat.bubbleRight}`}
              style={play(['pop', 29.4, 0.4, SPRING])}
            >
              <span className={chat.line} lang="ja">
                ええ、いいですね！
              </span>
            </div>
          </div>
          <div className="chatCat them">
            <TalkCat mascot="miko" stage="remaja" size={150} mood="happy" spans={[MIKO_LINE]} />
            <span className={chat.nameplate}>Miko</span>
          </div>
          <div className="chatCat me" style={play(['walkIn', 25.1, 0.9])}>
            <TalkCat mascot="atum" stage="remaja" size={150} spans={[ATUM_LINE]} />
          </div>
        </div>
        <div className="chatPanel">
          <p className={chat.situation} style={play(['labelIn', 25.3, 0.4])}>
            <span className={chat.situationLabel}>
              <Icon name="info" size={16} strokeWidth={2.6} />
              Situasi
            </span>
            Miko mengajakmu nonton film bareng. Bilang mau!
          </p>
          <div className="replies">
            {REPLIES.map((reply, index) => (
              <Swap
                key={reply}
                end={end}
                className="swap"
                phases={[
                  [
                    24.8,
                    <ChoiceButton
                      align="center"
                      lang="ja"
                      shortcut={index + 1}
                      className={chat.choice}
                    >
                      {reply}
                    </ChoiceButton>,
                  ],
                  ...(index === 1
                    ? ([
                        [
                          28.9,
                          <ChoiceButton
                            align="center"
                            lang="ja"
                            shortcut={2}
                            state="selected"
                            className={chat.choice}
                          >
                            {reply}
                          </ChoiceButton>,
                        ],
                        [
                          29.35,
                          <ChoiceButton
                            align="center"
                            lang="ja"
                            state="correct"
                            className={chat.choice}
                          >
                            {reply}
                          </ChoiceButton>,
                        ],
                      ] as [number, ReactNode][])
                    : ([
                        [
                          29.35,
                          <ChoiceButton
                            align="center"
                            lang="ja"
                            state="disabled"
                            className={chat.choice}
                          >
                            {reply}
                          </ChoiceButton>,
                        ],
                      ] as [number, ReactNode][])),
                ]}
              />
            ))}
          </div>
        </div>
        <div className="foot">
          <Swap
            end={end}
            phases={[
              [
                24.8,
                <Button block disabled>
                  Periksa
                </Button>,
              ],
              [28.9, <Button block>Periksa</Button>],
            ]}
          />
        </div>
        <Tap x={180} y={516} at={28.9} />
        <Tap x={180} y={653} at={29.3} />
        <Sheet at={29.55} title="Pas!" line="ええ、いいですね！" go={40} />
      </Phone>
    </Shot>
  )
}

/* ---------- 8. kucing tumbuh dan berkostum ---------- */
const STAGES: { stage: CatStage; at: number }[] = [
  { stage: 'bayi', at: 31.85 },
  { stage: 'anak', at: 32.25 },
  { stage: 'remaja', at: 32.65 },
  { stage: 'muda', at: 33.05 },
  { stage: 'dewasa', at: 33.45 },
]
const OUTFITS: { costume: CostumeId; at: number; name: string }[] = [
  { costume: 'onigiri', at: 33.95, name: 'Onigiri' },
  { costume: 'katak', at: 34.3, name: 'Katak' },
  { costume: 'maneki', at: 34.65, name: 'Maneki-neko' },
]
const GROW_END = 35.0

function Grow() {
  const looks = [
    ...STAGES.map((item) => ({
      at: item.at,
      stage: item.stage,
      costume: null as CostumeId | null,
    })),
    ...OUTFITS.map((item) => ({ at: item.at, stage: 'dewasa' as CatStage, costume: item.costume })),
  ]
  return (
    <Shot start={31.6} end={GROW_END}>
      <h2 className="title" style={play(['labelIn', 31.65, 0.6])}>
        Kucingmu <em>tumbuh</em> sambil belajar
      </h2>
      <svg className="growRing" viewBox="0 0 400 400" aria-hidden>
        <circle className="ringTrack" cx="200" cy="200" r="184" />
        <circle
          className="ringFill"
          cx="200"
          cy="200"
          r="184"
          pathLength={1}
          style={
            {
              '--from': 1,
              '--to': 0.02,
              ...play(['dash', 31.8, 1.8, 'cubic-bezier(0.4, 0, 0.2, 1)']),
            } as CSSProperties
          }
        />
      </svg>
      {looks.map((look, index) => {
        const next = looks[index + 1]
        return (
          <During
            key={look.at}
            from={look.at}
            to={next?.at ?? GROW_END}
            className="growCat"
            steps={[['morph', look.at, 0.35, SPRING]]}
          >
            <Cat
              mascot="atum"
              stage={look.stage}
              costume={look.costume}
              mood={look.costume ? 'cheer' : 'happy'}
              size={290}
              label=""
            />
          </During>
        )
      })}
      <div className="level" style={play(['labelIn', 31.85, 0.4])}>
        Lv{' '}
        <span
          className="count lv"
          style={play(['countLv', 31.85, 1.7, 'cubic-bezier(0.4, 0, 0.2, 1)'])}
        />
      </div>
      <Swap
        end={GROW_END}
        className="swap costumeTag"
        phases={OUTFITS.map((item): [number, ReactNode] => [
          item.at,
          <span style={play(['pop', item.at, 0.3, SPRING])}>
            <Icon name="hanger" size={18} /> {item.name}
          </span>,
        ])}
      />
    </Shot>
  )
}

/* ---------- 9. setiap hari ---------- */
const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

function Daily() {
  return (
    <Shot start={GROW_END} end={37.6}>
      <div className="streakPaw" style={play(['stamp', 35.1, 0.6, SPRING])}>
        <Paw size={140} />
      </div>
      <div className="streakNum">
        <span
          className="count"
          style={play(
            ['count', 35.2, 1.3, 'cubic-bezier(0.3, 0, 0.2, 1)'],
            ['thump', 36.5, 0.35, 'ease-out', 'none'],
          )}
        />
        <small>day streak</small>
      </div>
      <div className="days">
        {DAYS.map((day, index) => (
          <span key={index} className="day">
            <i style={play(['dayOn', 35.9 + index * 0.08, 0.3, SPRING])}>
              <Icon name="check" size={18} strokeWidth={3.2} />
            </i>
            {day}
          </span>
        ))}
      </div>
      <h2 className="title daily" style={play(['labelIn', 35.3, 0.6])}>
        Tiap hari, <em>sedikit demi sedikit</em>
      </h2>
      <p className="jpLine" lang="ja" style={play(['labelIn', 35.9, 0.6])}>
        まいにち、すこしずつ
      </p>
    </Shot>
  )
}

/* ---------- 10. empat jalur bergabung menjadi paw atum ---------- */
const PAW_BOX = { x: 140, y: 190, size: 260 }
const PAW_K = PAW_BOX.size / 64
const MERGE = 38.9
const PIECES = [
  {
    label: 'Belajar',
    at: 37.75,
    x: 92,
    y: 330,
    art: (
      <span className="miniTiles" lang="ja">
        <i>これ</i>
        <i>は</i>
      </span>
    ),
  },
  { label: 'Huruf', at: 38.0, x: 205, y: 225, art: <b lang="ja">あ</b> },
  { label: 'Kata', at: 38.25, x: 335, y: 225, art: <span className="miniEmoji">🐱</span> },
  { label: 'Ngobrol', at: 38.5, x: 448, y: 330, art: <Icon name="chat" size={44} /> },
]

function Finale() {
  return (
    <Shot start={37.6} end={43.0}>
      {PIECES.map((piece, index) => {
        const toe = PAW_TOES[index]!
        const tx = PAW_BOX.x + toe.cx * PAW_K - piece.x
        const ty = PAW_BOX.y + toe.cy * PAW_K - piece.y
        return (
          <div
            key={piece.label}
            className="piece"
            style={
              {
                left: piece.x - 60,
                top: piece.y - 70,
                '--tx': `${tx}px`,
                '--ty': `${ty}px`,
                ...play(
                  ['dropIn', piece.at, 0.45, SPRING],
                  ['merge', MERGE + index * 0.04, 0.42, 'cubic-bezier(0.6, 0, 0.4, 1)', 'forwards'],
                ),
              } as CSSProperties
            }
          >
            <div className="pieceArt">{piece.art}</div>
            <span>{piece.label}</span>
          </div>
        )
      })}
      <svg
        className="bigPaw"
        viewBox="0 0 64 64"
        style={{ left: PAW_BOX.x, top: PAW_BOX.y, width: PAW_BOX.size, height: PAW_BOX.size }}
        aria-hidden
      >
        {PAW_TOES.map((toe, index) => (
          <g key={index} transform={`rotate(${toe.rotate} ${toe.cx} ${toe.cy})`}>
            <ellipse
              cx={toe.cx}
              cy={toe.cy}
              rx={toe.rx}
              ry={toe.ry}
              style={play(['toeIn', MERGE + 0.32 + index * 0.04, 0.4, SPRING])}
            />
          </g>
        ))}
        <path d={PAW_PAD} style={play(['padIn', MERGE + 0.45, 0.45, SPRING])} />
      </svg>
      <span className="ring finaleRing" style={play(['ringOut', MERGE + 0.5, 0.8, 'ease-out'])} />
      <div className="wordmark finaleWord" style={play(['wordIn', 39.55, 0.6])}>
        atum
      </div>
      <div className="finaleCrew">
        {CREW.map((cat, index) => (
          <span key={cat.mascot} style={play(['hopIn', 39.95 + index * 0.1, 0.6, SPRING])}>
            <Cat mascot={cat.mascot} stage="remaja" mood="happy" size={124} label="" />
          </span>
        ))}
      </div>
      <p className="free" style={play(['labelIn', 40.55, 0.6])}>
        Gratis. Tanpa langganan.
      </p>
      <span className="url" style={play(['labelIn', 40.9, 0.6])}>
        atumu.vercel.app
      </span>
    </Shot>
  )
}

/* ---------- teks untuk narasi Aoi (bahasa Jepang) ---------- */
const SUBTITLES: { at: number; length: number; ja: string; text: string }[] = [
  { at: 1.75, length: 1.4, ja: 'こんにちは！', text: 'Halo! Ini atum.' },
  {
    at: 3.3,
    length: 3.4,
    ja: 'わたしの ねこ、かわいい？',
    text: 'Bikin kucingmu sendiri. Lucu, kan?',
  },
  { at: 7.1, length: 4.4, ja: 'いっぽずつ、いこう！', text: 'Pelan-pelan, dari kota ke kota.' },
  {
    at: 11.8,
    length: 4.6,
    ja: 'ひらがなから、はじめよう！',
    text: 'Mulai dari nol, huruf demi huruf.',
  },
  { at: 18.6, length: 3.0, ja: 'かんじも、だいじょうぶ！', text: 'Kana dan kanji, santai aja.' },
  { at: 21.8, length: 3.0, ja: 'ことば、あつめよう！', text: 'Kumpulkan kata baru.' },
  { at: 25.0, length: 1.3, ja: 'はなそう！', text: 'Ngobrol bareng Miko.' },
  { at: 31.8, length: 3.2, ja: 'ねこが そだつよ！', text: 'Kucingmu tumbuh dan berkostum.' },
  { at: 35.2, length: 3.5, ja: 'まいにち、すこしずつ。', text: 'Tiap hari, sedikit demi sedikit.' },
]

function Subtitles() {
  return (
    <>
      {SUBTITLES.map((line) => (
        <p
          key={line.at}
          className="subtitle"
          style={play(
            ['on', line.at, line.length, 'linear', 'none'],
            ['labelIn', line.at, 0.3],
            ['fadeOut', line.at + line.length - 0.3, 0.3, 'ease-in', 'forwards'],
          )}
        >
          <span lang="ja">{line.ja}</span>
          {line.text}
        </p>
      ))}
    </>
  )
}

export function Promo() {
  return (
    <main className="stage">
      <div className="sky" style={play(['drift', 0, 43, 'linear', 'both'])} />
      <Intro />
      <Crew />
      <Journey />
      <Learn />
      <Kana />
      <Words />
      <ChatSim />
      <Grow />
      <Daily />
      <Finale />
      <SectionBar />
      <Subtitles />
    </main>
  )
}

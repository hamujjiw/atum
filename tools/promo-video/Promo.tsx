import type { CSSProperties, ReactNode } from 'react'
import { Cat, Logo, Paw } from '@/components/ui'
import type { CatMood, CatStage } from '@/domain/catGrowth'
import type { CostumeId } from '@/domain/costume'
import type { MascotId } from '@/domain/mascot'
import { sceneUrl } from '@/screens/chat/scenes'

/** [nama keyframes, mulai (detik), lama (detik), easing, fill, ulang] */
type Step = [string, number, number, string?, string?, (number | 'infinite')?]

const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)'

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

/** Tampil dari `start` sampai `end`, dengan muncul memantul dan hilang mengecil. */
const window_ = (start: number, end: number, enter = 'pop'): CSSProperties =>
  play([enter, start, 0.32], ['out', end - 0.15, 0.15, 'ease-in', 'forwards'])

function Scene({
  start,
  end,
  className,
  children,
}: {
  start: number
  end: number
  className?: string
  children: ReactNode
}) {
  return (
    <section
      className={`scene ${className ?? ''}`}
      style={play(['on', start, end - start, 'linear', 'none'])}
    >
      <div className="sceneInner" style={play(['sceneIn', start, 0.4])}>
        {children}
      </div>
    </section>
  )
}

function Caption({
  at,
  text,
  out,
  className,
}: {
  at: number
  text: string
  out?: number
  className?: string
}) {
  return (
    <h2
      className={`caption ${className ?? ''}`}
      style={out ? play(['out', out - 0.15, 0.15, 'ease-in', 'forwards']) : undefined}
    >
      {text.split(' ').map((word, index) => (
        <span key={index} className="word" style={play(['word', at + index * 0.07, 0.4])}>
          {word}
        </span>
      ))}
    </h2>
  )
}

interface CatLook {
  mascot: MascotId
  stage: CatStage
  size: number
  mood?: CatMood
  costume?: CostumeId | null
  headband?: boolean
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

function Bubble({
  side,
  jp,
  id,
  style,
}: {
  side: 'left' | 'right'
  jp: string
  id: string
  style: CSSProperties
}) {
  return (
    <div className={`bubble ${side}`} style={style}>
      <p lang="ja">{jp}</p>
      <span>{id}</span>
    </div>
  )
}

/* Durasi klip suara (detik): Atum jf_alpha, Miko jf_gongitsune yang dinaikkan 6%. */
const say = (at: number, length: number): [number, number] => [at, at + length]

function Hook() {
  const prints = [
    [250, 860],
    [300, 770],
    [240, 680],
    [295, 590],
  ] as const
  return (
    <Scene start={0} end={3.2} className="mizutama">
      {prints.map(([x, y], index) => (
        <span
          key={index}
          className="print"
          style={{
            left: x,
            top: y,
            rotate: index % 2 ? '12deg' : '-12deg',
            ...play(['print', 0.1 + index * 0.25, 0.5]),
          }}
        >
          <Paw size={46} />
        </span>
      ))}
      <div className="bigPaw" style={play(['stamp', 1.0, 0.45])}>
        <Paw size={170} />
      </div>
      <div className="hookLogo" style={play(['rise', 1.2, 0.45])}>
        <Logo size="lg" tone="white" />
      </div>
      <Caption at={1.45} text="Mau jago bahasa Jepang?" className="hookCaption" />
      <div className="peek" style={play(['peek', 1.55, 0.5])}>
        <Bubble side="right" jp="やっほー！" id="Halo!" style={play(['pop', 1.7, 0.3])} />
        <TalkCat mascot="atum" stage="remaja" size={330} spans={[say(1.75, 0.73)]} />
      </div>
    </Scene>
  )
}

const CREW: { mascot: MascotId; name: string; trait: string }[] = [
  { mascot: 'atum', name: 'Atum', trait: 'rajin' },
  { mascot: 'miko', name: 'Miko', trait: 'mager' },
  { mascot: 'ace', name: 'Ace', trait: 'lincah' },
  { mascot: 'mochi', name: 'Mochi', trait: 'manja' },
]

function Crew() {
  return (
    <Scene start={3.2} end={6.6} className="warm">
      <Caption at={3.3} text="Kenalan sama 4 kucing gemes" className="top" />
      <div className="crew">
        {CREW.map((cat, index) => (
          <div
            key={cat.mascot}
            className="crewCat"
            style={play(['drop', 3.25 + index * 0.25, 0.55])}
          >
            {cat.mascot === 'atum' ? (
              <TalkCat mascot="atum" stage="remaja" size={250} spans={[say(4.6, 1.11)]} />
            ) : (
              <Cat mascot={cat.mascot} stage="remaja" mood="happy" size={250} label="" />
            )}
            <span className="nameTag">
              <b>{cat.name}</b> {cat.trait}
            </span>
          </div>
        ))}
      </div>
      <Bubble
        side="left"
        jp="はじめまして！"
        id="Salam kenal!"
        style={{ ...window_(4.5, 6.6), left: 140, top: 820 }}
      />
    </Scene>
  )
}

/* Ubin susun kalimat: posisi bank (asal) dan baris jawaban (tujuan) di layar HP. */
const TILES = [
  { jp: 'これ', w: 60, from: [138, 432], to: [20, 262], at: 7.5 },
  { jp: 'は', w: 44, from: [112, 372], to: [86, 262], at: 7.85 },
  { jp: '一', ruby: 'いち', w: 44, from: [60, 372], to: [136, 262], at: 8.2 },
  { jp: 'です', w: 60, from: [70, 432], to: [186, 262], at: 8.55 },
  { jp: 'か', w: 44, from: [216, 372], to: [252, 262], at: 8.9 },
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
  className,
}: {
  jp: string
  ruby?: string
  w: number
  style: CSSProperties
  className?: string
}) {
  return (
    <span className={`tile ${className ?? ''}`} style={{ width: w, ...style }} lang="ja">
      {ruby && <small>{ruby}</small>}
      {jp}
    </span>
  )
}

function Lesson() {
  return (
    <Scene start={6.6} end={11.4} className="soft">
      <Caption at={6.75} text="5 menit sehari, rasanya kayak main game" className="top" />
      <div className="phone" style={play(['phoneIn', 6.6, 0.55])}>
        <div className="screen">
          <div className="bar">
            <span className="close">×</span>
            <span className="track">
              <span className="fill" style={play(['fill', 9.5, 0.5])} />
            </span>
          </div>
          <h3 className="qTitle">Terjemahkan kalimat ini</h3>
          <div className="prompt">
            <TalkCat mascot="atum" stage="anak" size={62} spans={[say(9.7, 1.24)]} />
            <span className="promptBubble">Apakah ini satu?</span>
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
                    ['fly', tile.at, 0.32],
                    ['tileWin', 9.55 + index * 0.06, 0.45, 'ease-out', 'forwards'],
                  ),
                } as CSSProperties
              }
            />
          ))}
          <span
            className="check"
            style={play(['ready', 8.95, 0.2], ['press', 9.35, 0.15, 'ease-out', 'none'])}
          >
            Periksa
          </span>
          <div className="sheet" style={play(['sheetUp', 9.5, 0.35])}>
            <div className="sheetHead">
              <span className="tick">✓</span>
              <b>Mantap!</b>
              <span className="xp" style={play(['pop', 9.9, 0.3])}>
                +10 XP
              </span>
            </div>
            <p lang="ja">これは一ですか。</p>
            <span className="go">Lanjut</span>
          </div>
        </div>
      </div>
    </Scene>
  )
}

function Combo() {
  return (
    <Scene start={11.4} end={14.0} className="night">
      <div className="rays" style={play(['spin', 11.4, 6, 'linear', 'both'])} />
      <div className="comboCat" style={play(['hop', 11.6, 0.6, 'ease-out', 'both', 3])}>
        <TalkCat mascot="atum" stage="remaja" size={340} headband spans={[say(11.9, 0.66)]} />
      </div>
      <div className="badge" style={play(['slam', 11.6, 0.4])}>
        <span lang="ja">すごい！</span>
        <b>Kombo x5!</b>
      </div>
      {[0, 1, 2].map((index) => (
        <span
          key={index}
          className={`star s${index}`}
          style={play(['pop', 11.8 + index * 0.1, 0.3])}
        >
          ★
        </span>
      ))}
      <div className="chips">
        <span className="chip" style={play(['pop', 12.4, 0.3])}>
          <Paw size={26} /> Streak 7 hari
        </span>
        <span className="chip gold" style={play(['pop', 12.55, 0.3])}>
          ⚡ +15 XP
        </span>
      </div>
      <Caption at={12.2} text="Kombo! Streak! XP!" className="bottom" />
    </Scene>
  )
}

function Choices({
  start,
  end,
  tap,
  items,
}: {
  start: number
  end: number
  tap: number
  items: string[]
}) {
  return (
    <div className="choices" style={window_(start, end, 'rise')}>
      <span className="pick">Pilih balasanmu</span>
      {items.map((item, index) => (
        <span
          key={item}
          className="choice"
          lang="ja"
          style={index === 0 ? play(['chosen', tap, 0.25]) : undefined}
        >
          {item}
          {index === 0 && <i className="ripple" style={play(['ripple', tap, 0.5])} />}
        </span>
      ))}
    </div>
  )
}

function Chat() {
  return (
    <Scene start={14.0} end={23.8} className="street">
      <img className="sceneBg" src={sceneUrl('jalan')} alt="" />
      <Caption at={14.15} text="Ngobrol bareng Miko" className="top light compact" />
      <div className="miko" style={play(['wave', 14.0, 0.5, 'ease-in-out', 'both', 3])}>
        <TalkCat
          mascot="miko"
          stage="remaja"
          size={250}
          spans={[say(15.45, 2.25), say(19.85, 1.77)]}
        />
        <span className="plate">Miko</span>
      </div>
      <div className="atumWalk" style={play(['walkIn', 14.2, 1.0, 'ease-out'])}>
        <div style={play(['bob', 14.2, 0.25, 'ease-in-out', 'none', 4])}>
          <TalkCat
            mascot="atum"
            stage="remaja"
            size={250}
            spans={[say(18.55, 1.09), say(22.15, 1.26)]}
          />
        </div>
        <span className="plate you">Kamu</span>
      </div>
      <Bubble
        side="left"
        jp="いっしょに えいがを 見ませんか？"
        id="Mau nonton film bareng?"
        style={{ ...window_(15.35, 19.7), left: 20, top: 120 }}
      />
      <Bubble
        side="right"
        jp="ええ、いいですね！"
        id="Boleh, seru tuh!"
        style={{ ...window_(18.5, 19.75), right: 20, top: 228 }}
      />
      <Bubble
        side="left"
        jp="どこで 会いましょうか？"
        id="Ketemu di mana?"
        style={{ ...window_(19.8, 23.8), left: 20, top: 120 }}
      />
      <Bubble
        side="right"
        jp="駅で 会いましょう！"
        id="Di stasiun aja!"
        style={{ ...window_(22.1, 23.8), right: 20, top: 228 }}
      />
      {[0, 1, 2].map((index) => (
        <span
          key={index}
          className={`heart h${index}`}
          style={play(['float', 23.0 + index * 0.15, 0.8, 'ease-out', 'forwards'])}
        >
          ♥
        </span>
      ))}
      <div className="panel">
        <div className="situation" style={window_(14.4, 17.4)}>
          <b>Situasi</b> Miko ngajak kamu nonton film. Jawab pakai bahasa Jepang!
        </div>
        <Choices
          start={17.4}
          end={19.0}
          tap={18.3}
          items={['ええ、いいですね。', 'あしたは ちょっと…。', '何も 食べません。']}
        />
        <Choices
          start={21.0}
          end={23.8}
          tap={21.9}
          items={['駅で 会いましょう。', '学校で ごはんを 食べます。', 'うちへ 帰ります。']}
        />
      </div>
    </Scene>
  )
}

const STAGES: { stage: CatStage; level: number }[] = [
  { stage: 'bayi', level: 1 },
  { stage: 'anak', level: 3 },
  { stage: 'remaja', level: 8 },
  { stage: 'muda', level: 17 },
  { stage: 'dewasa', level: 24 },
]
const OUTFITS: { costume: CostumeId; name: string }[] = [
  { costume: 'onigiri', name: 'Onigiri' },
  { costume: 'katak', name: 'Katak' },
  { costume: 'maneki', name: 'Maneki-neko' },
  { costume: 'samurai', name: 'Samurai' },
  { costume: 'ninja', name: 'Ninja' },
  { costume: 'sakura', name: 'Sakura' },
  { costume: 'unicorn', name: 'Unicorn' },
  { costume: 'raja', name: 'Raja' },
]

function Grow() {
  const growAt = (index: number) => 23.95 + index * 0.36
  const dressAt = (index: number) => 26.0 + index * 0.24
  return (
    <Scene start={23.8} end={28.0} className="sun">
      <div className="burst" style={play(['spin', 23.8, 8, 'linear', 'both'])} />
      <Caption at={23.9} text="Makin rajin, kucingmu makin gede" className="top" out={26.0} />
      <Caption at={26.0} text="Koleksi 25 kostum lucu" className="top" />
      <div className="stageCat">
        {STAGES.map((item, index) => {
          const end = index === STAGES.length - 1 ? 26.0 : growAt(index + 1)
          return (
            <div
              key={item.stage}
              className="layer"
              style={play(
                ['grow', growAt(index), 0.3],
                ['vanish', end, 0.01, 'linear', 'forwards'],
              )}
            >
              <Cat
                mascot="atum"
                stage={item.stage}
                mood={index === 4 ? 'cheer' : 'happy'}
                size={330}
                label=""
              />
              <span className="level">Lv {item.level}</span>
            </div>
          )
        })}
        {OUTFITS.map((item, index) => {
          const last = index === OUTFITS.length - 1
          return (
            <div
              key={item.costume}
              className="layer"
              style={play(
                ['flip', dressAt(index), 0.22],
                ...(last
                  ? []
                  : [['vanish', dressAt(index + 1), 0.01, 'linear', 'forwards'] as Step]),
              )}
            >
              <Cat
                mascot="atum"
                stage="remaja"
                mood="happy"
                costume={item.costume}
                size={330}
                label=""
              />
              <span className="level costume">{item.name}</span>
            </div>
          )
        })}
      </div>
      <div className="mikoPeek" style={play(['peek', 26.8, 0.45])}>
        <Bubble side="left" jp="かわいい！" id="Lucu banget!" style={play(['pop', 26.95, 0.3])} />
        <TalkCat mascot="miko" stage="remaja" size={230} spans={[say(27.0, 1.03)]} />
      </div>
    </Scene>
  )
}

function End() {
  return (
    <Scene start={28.0} end={31.5} className="mizutama">
      <div className="endLogo" style={play(['stamp', 28.2, 0.45])}>
        <Logo size="lg" tone="white" />
      </div>
      <p className="tagline" lang="ja" style={play(['word', 28.65, 0.4])}>
        まいにち、すこしずつ
      </p>
      <span className="free" style={play(['pop', 29.0, 0.35])}>
        <i>✓</i> Gratis sepenuhnya, tanpa langganan
      </span>
      <span className="url" style={play(['pop', 29.3, 0.35])}>
        atumu.vercel.app
      </span>
      <span className="features" style={play(['word', 29.6, 0.4])}>
        Hiragana · Katakana · Kanji · Ngobrol
      </span>
      <div className="endCrew">
        {CREW.map((cat, index) => (
          <div
            key={cat.mascot}
            style={play(
              ['drop', 28.4 + index * 0.15, 0.5],
              ['hop', 29.2 + index * 0.12, 0.55, 'ease-out', 'none', 3],
            )}
          >
            {cat.mascot === 'atum' ? (
              <TalkCat mascot="atum" stage="remaja" size={150} spans={[say(28.7, 1.45)]} />
            ) : (
              <Cat mascot={cat.mascot} stage="remaja" mood="cheer" size={150} label="" />
            )}
          </div>
        ))}
      </div>
    </Scene>
  )
}

const CUTS = [3.2, 6.6, 11.4, 14.0, 23.8, 28.0]

export function Promo() {
  return (
    <main className="stage">
      <Hook />
      <Crew />
      <Lesson />
      <Combo />
      <Chat />
      <Grow />
      <End />
      {CUTS.map((at) => (
        <span
          key={at}
          className="flash"
          style={play(['flash', at - 0.06, 0.3, 'ease-out', 'none'])}
        />
      ))}
    </main>
  )
}

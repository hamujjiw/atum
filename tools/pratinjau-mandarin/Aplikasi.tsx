import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
  createContext,
  useContext,
} from 'react'
import {
  BottomSheet,
  Button,
  Cat,
  ChoiceButton,
  Icon,
  IconButton,
  ProgressBar,
  type ChoiceState,
} from '@/components/ui'
import { Segmented } from '@/components/app/Segmented'
import page from '@/components/app/Page.module.css'
import { Tracer } from '@/components/exercises/TraceExercise'
import exercise from '@/components/exercises/Exercises.module.css'
import { FeedbackPanel } from '@/components/player/FeedbackPanel'
import player from '@/components/player/Player.module.css'
import teach from '@/components/player/Teach.module.css'
import { cx } from '@/lib/cx'
import goresanJson from './goresan.json' with { type: 'json' }
import suaraJson from './suara.json' with { type: 'json' }
import {
  denganNada,
  HANZI,
  HANZI_DIPELAJARI,
  klip,
  NADA,
  PAW,
  PINYIN,
  SESI_HANZI,
  STASIUN,
  ucap,
  type Langkah,
  type Nada,
  type Sesi,
} from './data'
import g from './gaya.module.css'

const goresan = goresanJson as Record<string, string[]>
const suara = suaraJson as Record<string, string>
const KOTAK = '0 0 109 109'
const HURUF = /[一-鿿]/

let pemutar: HTMLAudioElement | undefined
function putar(kunci: string) {
  pemutar?.pause()
  const isi = suara[kunci]
  if (!isi) return
  const url = URL.createObjectURL(
    new Blob([Uint8Array.from(atob(isi), (c) => c.charCodeAt(0))], { type: 'audio/mpeg' }),
  )
  pemutar = new Audio(url)
  pemutar.onended = () => URL.revokeObjectURL(url)
  void pemutar.play().catch(() => undefined)
}

const acak = <T,>(isi: readonly T[]): T[] => {
  const hasil = [...isi]
  for (let i = hasil.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[hasil[i], hasil[j]] = [hasil[j]!, hasil[i]!]
  }
  return hasil
}

type PinyinMode = 'belum' | 'semua' | 'tidak'
/** Pinyin di atas hanzi: bawaannya hanya untuk hanzi yang belum dipelajari di tab Hanzi. */
function Zh({
  children,
  size = 'md',
  pinyin = 'belum',
}: {
  children: string
  size?: 'sm' | 'md' | 'lg' | 'hero'
  pinyin?: PinyinMode
}) {
  const huruf = [...children]
  const tampil = (h: string) =>
    HURUF.test(h) && pinyin !== 'tidak' && (pinyin === 'semua' || !HANZI_DIPELAJARI.includes(h))
  const ada = huruf.some(tampil)
  return (
    <span lang="zh-CN" className={cx(g.zh, g[size])}>
      {huruf.map((h, i) => (
        <span key={i}>
          {ada && <i lang="zh-Latn">{tampil(h) ? PINYIN[h] : ''}</i>}
          {h}
        </span>
      ))}
    </span>
  )
}

/** Teks Indonesia yang boleh berisi hanzi. */
const Campur = ({ children }: { children: string }) => (
  <>
    {children.split(/([一-鿿]+[？！。]?)/).map((b, i) =>
      i % 2 ? (
        <Zh key={i} size="sm" pinyin="tidak">
          {b}
        </Zh>
      ) : (
        b
      ),
    )}
  </>
)

const EKOR: Record<Nada, [string, number, number]> = {
  1: ['M12 14H88', 88, 14],
  2: ['M12 44C38 42 66 30 88 10', 88, 10],
  3: ['M12 30C22 50 42 54 54 46S76 30 88 20', 88, 20],
  4: ['M12 10C40 16 66 32 88 48', 88, 48],
}
function Ekor({ n, lebar = 64, className }: { n: Nada; lebar?: number; className?: string }) {
  const [d, x, y] = EKOR[n]
  return (
    <svg
      viewBox="0 0 100 58"
      width={lebar}
      height={lebar * 0.58}
      className={cx(g.tail, className)}
      aria-hidden="true"
      fill="none"
      strokeLinecap="round"
    >
      <path d={d} strokeWidth={15} />
      <path d={d} strokeWidth={10.5} />
      <circle cx={x} cy={y} r={4.6} />
    </svg>
  )
}

const Dengar = ({ kunci, label = 'Dengarkan' }: { kunci: string; label?: string }) => (
  <Button variant="secondary" icon={<Icon name="volume" />} onClick={() => putar(kunci)}>
    {label}
  </Button>
)
const Speaker = ({ kunci }: { kunci: string }) => (
  <button
    type="button"
    className={g.sound}
    data-kunci={kunci}
    aria-label="Dengarkan lagi"
    onClick={() => putar(kunci)}
  >
    <Icon name="volume" size={34} />
  </button>
)

function Kartu({
  chip,
  tombol = 'Lanjut',
  kunci,
  onLanjut,
  children,
}: {
  chip: string
  tombol?: string
  kunci?: string
  onLanjut: () => void
  children: ReactNode
}) {
  useEffect(() => {
    if (kunci) putar(kunci)
  }, [kunci])
  return (
    <>
      <div className={teach.body}>
        <span className={teach.chip}>
          <Icon name="star" size={14} />
          {chip}
        </span>
        <div className={cx(teach.card, teach.raisedCard)}>{children}</div>
      </div>
      <div className={cx(player.foot, g.cardFoot)}>
        <Button block onClick={onLanjut}>
          {tombol}
        </Button>
      </div>
    </>
  )
}

interface SoalProps {
  onNilai: (benar: boolean) => void
}

function Pilih({
  judul,
  atas,
  kunci,
  opsi,
  kolom,
  onNilai,
  selesai,
}: SoalProps & {
  judul: string
  atas?: ReactNode
  kunci?: string
  /** Opsi pertama selalu jawabannya; urutan tampilnya diacak sekali. */
  opsi: ReactNode[]
  kolom?: boolean
  selesai: boolean
}) {
  const [urutan] = useState(() =>
    kolom && opsi.length === 4 ? opsi.map((_, i) => i) : acak(opsi.map((_, i) => i)),
  )
  const [pilih, setPilih] = useState<number | null>(null)
  useEffect(() => {
    if (kunci) putar(kunci)
  }, [kunci])
  const keadaan = (i: number): ChoiceState =>
    !selesai
      ? pilih === i
        ? 'selected'
        : 'idle'
      : i === 0
        ? 'correct'
        : pilih === i
          ? 'wrong'
          : 'disabled'
  return (
    <>
      <div className={cx(player.body, g.room)}>
        <h1 className={exercise.title}>{judul}</h1>
        {atas}
        <div className={kolom && opsi.length === 4 ? g.toneChoice : g.answers}>
          {urutan.map((i) => (
            <ChoiceButton key={i} align="center" state={keadaan(i)} onClick={() => setPilih(i)}>
              {opsi[i]}
            </ChoiceButton>
          ))}
        </div>
      </div>
      <Dok selesai={selesai}>
        <Button block disabled={pilih === null} onClick={() => onNilai(pilih === 0)}>
          Periksa
        </Button>
      </Dok>
    </>
  )
}

/** Lembar umpan balik soal yang sedang tampil, dipasang di sel yang sama dengan tombol Periksa seperti di aplikasi. */
const Lembar = createContext<ReactNode>(null)

function Dok({ selesai, children }: { selesai?: boolean; children?: ReactNode }) {
  return (
    <div className={player.dock}>
      {children && <div className={cx(player.foot, selesai && g.held)}>{children}</div>}
      {useContext(Lembar)}
    </div>
  )
}

/** Nada: urutan tombol tetap (datar, naik, rendah, turun) supaya tempatnya ikut diingat. */
function PilihNada({
  kunci,
  n,
  onNilai,
  selesai,
}: SoalProps & { kunci: string; n: Nada; selesai: boolean }) {
  const [pilih, setPilih] = useState<Nada | null>(null)
  useEffect(() => putar(kunci), [kunci])
  return (
    <>
      <div className={cx(player.body, g.room)}>
        <h1 className={exercise.title}>Nada yang mana?</h1>
        <Speaker kunci={kunci} />
        <div className={g.toneChoice}>
          {([1, 2, 3, 4] as const).map((i) => (
            <ChoiceButton
              key={i}
              align="center"
              state={
                !selesai
                  ? pilih === i
                    ? 'selected'
                    : 'idle'
                  : i === n
                    ? 'correct'
                    : pilih === i
                      ? 'wrong'
                      : 'disabled'
              }
              onClick={() => setPilih(i)}
            >
              <Ekor n={i} />
              {NADA[i].nama}
            </ChoiceButton>
          ))}
        </div>
      </div>
      <Dok selesai={selesai}>
        <Button block disabled={pilih === null} onClick={() => onNilai(pilih === n)}>
          Periksa
        </Button>
      </Dok>
    </>
  )
}

function Susun({
  langkah,
  onNilai,
  selesai,
}: SoalProps & { langkah: Extract<Langkah, { k: 'susun' }>; selesai: boolean }) {
  const [ubin] = useState(() => acak(langkah.ubin))
  const [isi, setIsi] = useState<string[]>([])
  return (
    <>
      <div className={cx(player.body, g.room)}>
        <h1 className={exercise.title}>Susun kalimatnya</h1>
        <p className={g.note}>{langkah.arti}</p>
        <div className={g.line} aria-label="Jawabanmu">
          {isi.map((u) => (
            <button
              key={u}
              type="button"
              className={g.word}
              disabled={selesai}
              onClick={() => setIsi(isi.filter((x) => x !== u))}
            >
              <Zh size="sm">{u}</Zh>
            </button>
          ))}
        </div>
        <div className={g.bank}>
          {ubin.map((u) => (
            <button
              key={u}
              type="button"
              className={g.word}
              aria-hidden={isi.includes(u)}
              disabled={selesai || isi.includes(u)}
              onClick={() => setIsi([...isi, u])}
            >
              <Zh size="sm">{u}</Zh>
            </button>
          ))}
        </div>
      </div>
      <Dok selesai={selesai}>
        <Button
          block
          disabled={isi.length === 0}
          onClick={() => onNilai(isi.join('') === langkah.jawab.join(''))}
        >
          Periksa
        </Button>
      </Dok>
    </>
  )
}

function Tulis({ h, pandu, onNilai }: SoalProps & { h: string; pandu: boolean }) {
  const [demo, setDemo] = useState(pandu ? 1 : 0)
  const { arti } = HANZI[h]!
  return (
    <>
      <div className={cx(player.body, g.room)}>
        <h1 className={exercise.title}>
          {pandu ? 'Tulis hanzinya' : `Tulis “${arti}” dari ingatan`}
        </h1>
        <div className={exercise.traceHead}>
          {pandu && (
            <Zh size="lg" pinyin="tidak">
              {h}
            </Zh>
          )}
          {pandu && <span className={exercise.traceLabel}>{arti}</span>}
          {pandu && (
            <IconButton
              icon="eye"
              label="Lihat contoh goresan"
              onClick={() => setDemo((d) => d + 1)}
            />
          )}
        </div>
        <Tracer
          kana={h}
          paths={goresan[h]!}
          viewBox={KOTAK}
          guided={pandu}
          startHint={!pandu}
          demo={demo}
          onDemoEnd={() => setDemo(0)}
          onDone={(salah) => onNilai(pandu || !salah)}
        />
      </div>
      <Dok />
    </>
  )
}

function KartuHanzi({ h, onLanjut }: { h: string; onLanjut: () => void }) {
  const info = HANZI[h]!
  const kunci = ucap(h)
  return (
    <Kartu chip="Hanzi baru" tombol="Tulis" kunci={kunci} onLanjut={onLanjut}>
      <svg viewBox={KOTAK} className={g.glyph} role="img" aria-label={h}>
        {goresan[h]!.map((d, i) => (
          <path
            key={i}
            d={d}
            className={info.batas === undefined ? undefined : i < info.batas ? g.a : g.b}
          />
        ))}
      </svg>
      {info.bagian && (
        <div className={g.parts}>
          {info.bagian.map((b) => (
            <span key={b}>{b}</span>
          ))}
        </div>
      )}
      <div className={teach.reading}>
        <span className={teach.meaning}>{info.arti}</span>
        {PINYIN[h]}
      </div>
      <p className={g.note}>
        <Campur>{info.cerita}</Campur>
      </p>
      <div className={g.steps} data-banyak={goresan[h]!.length > 8 || undefined} aria-hidden="true">
        {goresan[h]!.map((_, i) => (
          <svg key={i} viewBox={KOTAK}>
            {goresan[h]!.slice(0, i + 1).map((d, j) => (
              <path key={j} d={d} />
            ))}
          </svg>
        ))}
      </div>
      <Dengar kunci={kunci} />
    </Kartu>
  )
}

/** Tinggi titik awal tiap ekor di gambarnya. */
const PANGKAL: Record<Nada, number> = { 1: 14, 2: 44, 3: 30, 4: 10 }

function KartuNada({ n, onLanjut }: { n: Nada; onLanjut: () => void }) {
  const kunci = klip(`ma${n}`, 'fm')
  return (
    <Kartu chip="Nada baru" tombol="Oke, sudah kenal" kunci={kunci} onLanjut={onLanjut}>
      <div className={g.toneCat}>
        {/* Pangkal ekor selalu di pinggul kucing, apa pun bentuk nadanya. */}
        <div className={g.big} style={{ top: 104 - PANGKAL[n] * 1.56 }}>
          <Ekor n={n} lebar={156} />
        </div>
        <div className={g.cat}>
          <Cat mascot="atum" look={null} wear={null} mood="idle" size="124px" label="" />
        </div>
      </div>
      <div className={teach.reading}>
        <span className={teach.readingLabel}>
          Nada {n}, {NADA[n].nama.toLowerCase()}
        </span>
        {denganNada('ma', n)}
      </div>
      <p className={g.note}>{NADA[n].ket}</p>
      <Dengar kunci={kunci} />
    </Kartu>
  )
}

function Layar({
  langkah,
  selesai,
  onNilai,
  onLanjut,
}: {
  langkah: Langkah
  selesai: boolean
  onNilai: (b: boolean) => void
  onLanjut: () => void
}) {
  switch (langkah.k) {
    case 'nadaBaru':
      return <KartuNada n={langkah.n} onLanjut={onLanjut} />
    case 'hanzi':
      return <KartuHanzi h={langkah.h} onLanjut={onLanjut} />
    case 'kata':
      return (
        <Kartu chip="Kata baru" kunci={langkah.klip} onLanjut={onLanjut}>
          <Zh size="hero" pinyin="semua">
            {langkah.zh}
          </Zh>
          <span className={teach.meaning}>{langkah.arti}</span>
          {langkah.bagian && (
            <p className={g.note}>
              <Campur>{langkah.bagian}</Campur>
            </p>
          )}
          <Dengar kunci={langkah.klip} />
        </Kartu>
      )
    case 'kartu':
      return (
        <Kartu chip="Cara baca" onLanjut={onLanjut}>
          <span className={teach.meaning}>{langkah.judul}</span>
          <p className={g.note}>{langkah.isi}</p>
          {langkah.contoh.map((c) => (
            <div key={c.klip} className={g.example}>
              <Zh pinyin="semua">{c.zh ?? c.py}</Zh>
              <p>{c.arti}</p>
              <Button
                size="icon"
                icon={<Icon name="volume" />}
                aria-label="Dengarkan"
                onClick={() => putar(c.klip)}
              />
            </div>
          ))}
        </Kartu>
      )
    case 'mirip':
      return (
        <Kartu chip="Bunyi mirip" onLanjut={onLanjut}>
          <span className={teach.meaning}>{langkah.judul}</span>
          <p className={g.note}>{langkah.isi}</p>
          {langkah.pasang.map((p) => (
            <div key={p[0].kunci} className={g.pair}>
              {p.map((x) => (
                <Dengar key={x.kunci} kunci={klip(x.kunci, 'fx')} label={x.py} />
              ))}
            </div>
          ))}
        </Kartu>
      )
    case 'pola':
      return (
        <Kartu chip="Pola baru" onLanjut={onLanjut}>
          <span className={teach.meaning}>
            <Campur>{langkah.rumus}</Campur>
          </span>
          <span className={teach.readingLabel}>{langkah.arti}</span>
          <p className={g.note}>
            <Campur>{langkah.isi}</Campur>
          </p>
          {langkah.contoh.map((c) => (
            <div key={c.klip} className={g.example}>
              <Zh>{c.zh}</Zh>
              <p>{c.arti}</p>
              <Button
                size="icon"
                icon={<Icon name="volume" />}
                aria-label="Dengarkan"
                onClick={() => putar(c.klip)}
              />
            </div>
          ))}
        </Kartu>
      )
    case 'pilihNada':
      return (
        <PilihNada
          kunci={klip(`${langkah.suku}${langkah.n}`, langkah.s + 'fxhm')}
          n={langkah.n}
          selesai={selesai}
          onNilai={onNilai}
        />
      )
    case 'pilihBunyi': {
      const kunci = klip(langkah.benar.kunci, langkah.s + 'fx')
      return (
        <Pilih
          judul="Mana yang kamu dengar?"
          atas={<Speaker kunci={kunci} />}
          kunci={kunci}
          kolom
          selesai={selesai}
          onNilai={onNilai}
          opsi={[langkah.benar, langkah.lain].map((x) => (
            <span key={x.kunci} className={g.py}>
              {x.py}
            </span>
          ))}
        />
      )
    }
    case 'pilih':
      return (
        <Pilih
          judul={langkah.minta}
          kunci={langkah.klip}
          selesai={selesai}
          onNilai={onNilai}
          kolom={
            langkah.opsi.every((o) => o.zh && [...o.zh].length === 1) && langkah.pinyin === false
          }
          atas={
            <>
              {langkah.klip && !langkah.zh && <Speaker kunci={langkah.klip} />}
              {langkah.zh && (
                <div className={cx(exercise.kanaCard, exercise.kanaCardSmall)}>
                  <Zh
                    size={langkah.zh.length > 6 ? 'md' : langkah.zh.length > 2 ? 'lg' : 'hero'}
                    pinyin={langkah.pinyin === false ? 'tidak' : 'belum'}
                  >
                    {langkah.zh}
                  </Zh>
                </div>
              )}
              {langkah.teks && <p className={g.note}>{langkah.teks}</p>}
            </>
          }
          opsi={langkah.opsi.map((o) =>
            o.zh ? (
              <Zh
                key={o.zh}
                size={[...o.zh].length === 1 ? 'lg' : 'sm'}
                pinyin={langkah.pinyin === false ? 'tidak' : 'belum'}
              >
                {o.zh}
              </Zh>
            ) : (
              o.teks
            ),
          )}
        />
      )
    case 'susun':
      return <Susun langkah={langkah} selesai={selesai} onNilai={onNilai} />
    case 'tulis':
      return <Tulis h={langkah.h} pandu={langkah.pandu} onNilai={onNilai} />
  }
}

function penjelasan(l: Langkah): ReactNode {
  if (l.k === 'pilihNada')
    return (
      <>
        Bunyinya {denganNada(l.suku, l.n)}, nada {l.n} ({NADA[l.n].nama.toLowerCase()}).
      </>
    )
  if (l.k === 'pilihBunyi')
    return (
      <>
        Yang terdengar {l.benar.py}, bukan {l.lain.py}.
      </>
    )
  if (l.k === 'pilih') return <Campur>{l.jelas}</Campur>
  if (l.k === 'susun')
    return (
      <Zh size="sm" pinyin="semua">
        {l.jawab.join('')}
      </Zh>
    )
  if (l.k === 'tulis') return <Campur>{`${l.h} (${PINYIN[l.h]}), ${HANZI[l.h]!.arti}.`}</Campur>
  return null
}
const adaNilai = (l: Langkah) =>
  ['pilihNada', 'pilihBunyi', 'pilih', 'susun', 'tulis'].includes(l.k)

function Pemutar({
  sesi,
  onTutup,
  onLulus,
}: {
  sesi: Sesi
  onTutup: () => void
  onLulus: () => void
}) {
  const [antrean, setAntrean] = useState<{ l: Langkah; ulang?: boolean }[]>(() =>
    sesi.langkah.map((l) => ({ l })),
  )
  const [i, setI] = useState(0)
  const [hasil, setHasil] = useState<boolean | null>(null)
  const [benar, setBenar] = useState(0)
  const kini = antrean[i]
  const soal = sesi.langkah.filter(adaNilai).length
  const lulus = !sesi.tes || benar >= sesi.tes.lulus

  const nilai = useCallback(
    (b: boolean) => {
      setHasil(b)
      if (b) setBenar((x) => x + 1)
      else if (!sesi.tes) setAntrean((a) => (a[i] ? [...a, { l: a[i].l, ulang: true }] : a))
      const l = antrean[i]?.l
      if (l?.k === 'susun') putar(l.klip)
    },
    [antrean, i, sesi.tes],
  )
  const ulangi = () => {
    setBenar(0)
    setI(0)
  }
  const lanjut = () => {
    setHasil(null)
    setI(i + 1)
    window.scrollTo(0, 0)
  }

  if (!kini)
    return (
      <main className={player.screen}>
        <div className={g.end}>
          <Cat
            mascot="atum"
            look={null}
            wear={null}
            mood={lulus ? 'happy' : 'idle'}
            size="140px"
            label=""
          />
          <h1 className={page.title}>
            {!sesi.tes ? 'Selesai!' : lulus ? 'Lulus!' : 'Belum lulus'}
          </h1>
          <p>
            {sesi.tes ? `Benar ${benar} dari ${soal}. Lulusnya ${sesi.tes.lulus}.` : sesi.judul}
          </p>
        </div>
        <div className={player.foot}>
          <Button block onClick={lulus ? onLulus : ulangi}>
            {lulus ? 'Lanjut' : 'Coba lagi'}
          </Button>
          {!lulus && (
            <Button block variant="ghost" onClick={onTutup}>
              Kembali
            </Button>
          )}
        </div>
      </main>
    )
  const pilihan = ['pilihNada', 'pilihBunyi', 'pilih'].includes(kini.l.k)
  return (
    <main className={cx(player.screen, pilihan && player.choiceLocked)}>
      <div className={player.top}>
        <IconButton icon="close" label="Tutup" onClick={onTutup} />
        <div className={player.barWrap}>
          <ProgressBar value={i / antrean.length} label="Kemajuan sesi" />
        </div>
        <span className={player.topLabel}>{kini.ulang ? 'Ulang lagi' : sesi.jenis}</span>
      </div>
      <Lembar
        value={
          hasil !== null && (
            <FeedbackPanel
              correct={hasil}
              title={hasil ? 'Benar!' : kini.l.k === 'tulis' ? 'Kita ulang nanti' : 'Belum tepat'}
              detail={penjelasan(kini.l)}
              actionLabel="Lanjut"
              onContinue={lanjut}
            />
          )
        }
      >
        <Layar
          key={i}
          langkah={kini.l}
          selesai={hasil !== null}
          onNilai={nilai}
          onLanjut={lanjut}
        />
      </Lembar>
    </main>
  )
}

const SIMPAN = 'atum-pratinjau-mandarin'
const baca = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(SIMPAN) ?? '[]') as string[]
  } catch {
    return []
  }
}

type Tab = 'nada' | 'hanzi' | 'paw'
const TAB: Record<Tab, Sesi[]> = { nada: STASIUN, hanzi: SESI_HANZI, paw: PAW }

export function Aplikasi() {
  const [beres, setBeres] = useState(baca)
  const [bebas, setBebas] = useState(false)
  const [tab, setTab] = useState<Tab>('nada')
  const [main, setMain] = useState<Sesi | null>(null)
  const [tanya, setTanya] = useState(false)
  const terbuka = bebas || beres.includes('n4')
  const daftar = TAB[tab]
  const berikut = useMemo(() => daftar.find((s) => !beres.includes(s.id)), [daftar, beres])
  const simpan = (isi: string[]) => {
    setBeres(isi)
    try {
      localStorage.setItem(SIMPAN, JSON.stringify(isi))
    } catch {
      // Penyimpanan bisa dimatikan di pratinjau; kemajuannya tetap berlaku sampai halaman ditutup.
    }
  }

  if (main)
    return (
      <Pemutar
        key={main.id}
        sesi={main}
        onTutup={() => setMain(null)}
        onLulus={() => {
          simpan([...new Set([...beres, main.id])])
          setMain(null)
          if (main.id === 'n4') setTab('hanzi')
          if (main.id === 'h3') setTab('paw')
        }}
      />
    )
  return (
    <main className={cx(page.page, g.home)}>
      <h1 className={page.title}>Mandarin</h1>
      <Segmented
        label="Bagian"
        value={tab}
        onChange={(v) => (v === 'nada' || terbuka ? setTab(v) : setTanya(true))}
        options={[
          { value: 'nada', label: 'Nada' },
          { value: 'hanzi', label: 'Hanzi', locked: !terbuka },
          { value: 'paw', label: 'Paw 1', locked: !terbuka },
        ]}
      />
      <Button block onClick={() => setMain(berikut ?? daftar[0]!)}>
        {!berikut
          ? 'Ulangi dari awal'
          : daftar.some((x) => beres.includes(x.id))
            ? 'Lanjut belajar'
            : 'Mulai belajar'}
      </Button>
      <div className={g.grid} data-tiga={daftar.length === 3 || undefined}>
        {daftar.map((s) => (
          <button
            key={s.id}
            type="button"
            className={g.tile}
            data-selesai={beres.includes(s.id)}
            onClick={() => setMain(s)}
          >
            <span className={g.pic}>
              {s.ikon.nada?.map((n) => (
                <Ekor key={n} n={n} lebar={(s.ikon.nada?.length ?? 1) > 2 ? 30 : 54} />
              ))}
              {s.ikon.zh && <Zh pinyin="tidak">{s.ikon.zh}</Zh>}
              {s.ikon.py}
            </span>
            {s.judul}
            {beres.includes(s.id) && (
              <Icon name="check" className={g.done} size={18} strokeWidth={3} />
            )}
          </button>
        ))}
      </div>
      <p className={g.tag}>Pratinjau khusus kamu. Isinya belum dicek penutur asli.</p>
      {beres.length > 0 && (
        <Button variant="ghost" onClick={() => simpan([])}>
          Mulai dari nol
        </Button>
      )}
      <BottomSheet
        open={tanya}
        onClose={() => setTanya(false)}
        title="Lulus tes nada dulu"
        footer={
          <>
            <Button
              block
              onClick={() => {
                setTanya(false)
                setMain(STASIUN[3]!)
              }}
            >
              Ikut tes nada
            </Button>
            <Button
              block
              variant="ghost"
              onClick={() => {
                setBebas(true)
                setTanya(false)
                setTab('hanzi')
              }}
            >
              Buka langsung, cuma mau lihat
            </Button>
          </>
        }
      >
        <p className={g.note}>Telinganya kenal nada dulu, baru hanzi dan Paw 1 terbuka.</p>
      </BottomSheet>
    </main>
  )
}

import { useState, type CSSProperties, type ReactNode } from 'react'
import {
  BottomSheet,
  Button,
  Card,
  Cat,
  ChoiceButton,
  Icon,
  IconButton,
  Jp,
  Logo,
  Modal,
  Paw,
  ProgressBar,
  ProgressRing,
  Skeleton,
  type ChoiceState,
} from '@/components/ui'
import { CAT_MOODS, CAT_STAGES, catGrowth, type CatMood, type CatStage } from '@/domain/catGrowth'
import { t } from '@/strings'
import styles from './ComponentGallery.module.css'

const palette = [
  {
    title: 'Ai',
    names: ['ai-900', 'ai-800', 'ai-700', 'ai-600', 'ai-500', 'ai-300', 'ai-100', 'ai-50'],
  },
  { title: 'Netral', names: ['sumi', 'sumi-2', 'sumi-3', 'line-2', 'line', 'washi-2', 'washi'] },
  {
    title: 'Makna',
    names: ['matcha-700', 'matcha', 'err-700', 'err', 'yama', 'yama-100', 'beni', 'lock'],
  },
]

const stages = [
  { tahap: 0, name: 'Huruf dan Bunyi', color: 'beni-600' },
  { tahap: 1, name: 'Bertahan Hidup', color: 'ai-600' },
  { tahap: 2, name: 'Kalimat Dasar', color: 'asagi' },
  { tahap: 3, name: 'Menuju N5', color: 'fuji' },
]

const catSizes: Record<CatStage, number> = {
  bayi: 44,
  anak: 54,
  remaja: 62,
  muda: 68,
  dewasa: 76,
}

const moodNames: Record<CatMood, string> = {
  idle: 'Diam',
  happy: 'Senang',
  sad: 'Sedih',
  sleep: 'Tidur',
  cheer: 'Bersorak',
  walk: 'Berjalan',
  wave: 'Melambai',
}

const kanaChoices = ['a', 'i', 'u', 'o']
const xpFormat = new Intl.NumberFormat('id-ID')

export function ComponentGallery() {
  return (
    <main className={styles.page}>
      <header className={styles.hero}>
        <Logo size="lg" tone="white" />
        <Jp className={styles.tagline}>{t.app.tagline}</Jp>
        <p className={styles.heroText}>Galeri komponen · fondasi tampilan Fase 1</p>
      </header>

      <Section title="Logo">
        <div className={styles.logoRow}>
          <Logo variant="icon" size="md" />
          <Logo variant="stacked" size="sm" />
          <Logo size="sm" />
        </div>
        <div className={styles.logoDark}>
          <Logo size="md" tone="white" />
        </div>
      </Section>

      <Section title="Warna">
        {palette.map((group) => (
          <div key={group.title} className={styles.stack}>
            <span className={styles.caption}>{group.title}</span>
            <div className={styles.swatches}>
              {group.names.map((name) => (
                <Swatch key={name} name={name} />
              ))}
            </div>
          </div>
        ))}
        <span className={styles.caption}>Warna tahap</span>
        <div className={styles.stageColors}>
          {stages.map((stage) => (
            <div key={stage.tahap} className={styles.stageColor} data-tahap={stage.tahap}>
              <span className={styles.stageNum}>{stage.tahap}</span>
              <span>{stage.name}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Tipografi">
        <p className={styles.typeDisplay}>Judul besar 34</p>
        <p className={styles.typeTitle}>Judul layar 26</p>
        <p className={styles.typeHeading}>Subjudul 20</p>
        <p>Teks isi 16 untuk penjelasan singkat.</p>
        <p className={styles.typeSmall}>Teks kecil 14</p>
        <p className={styles.typeMicro}>Label 13</p>
        <div className={styles.jpRow}>
          <Jp size="kana">あ</Jp>
          <Jp size="word">ほん</Jp>
        </div>
        <Jp size="sentence" as="p">
          これはほんです。
        </Jp>
      </Section>

      <Section title="Tombol">
        <div className={styles.stack}>
          <Button block>Mulai belajar</Button>
          <Button block variant="secondary">
            Aku sudah punya akun
          </Button>
          <div className={styles.grid}>
            <Button variant="success">{t.common.continue}</Button>
            <Button variant="danger">Mengerti</Button>
          </div>
          <div className={styles.grid}>
            {stages.map((stage) => (
              <div key={stage.tahap} data-tahap={stage.tahap} className={styles.stack}>
                <Button block variant="stage">
                  Tahap {stage.tahap}
                </Button>
              </div>
            ))}
          </div>
          <Button block disabled>
            {t.common.check}
          </Button>
          <LoadingButtonDemo />
          <Button variant="ghost">{t.common.later}</Button>
        </div>
      </Section>

      <Section title="Tombol ikon">
        <div className={styles.row}>
          <IconButton icon="close" label={t.common.close} />
          <IconButton icon="volume" label={t.common.listen} variant="soft" />
          <IconButton icon="settings" label="Pengaturan" />
          <IconButton icon="chevronLeft" label={t.common.back} />
        </div>
        <div className={styles.row} aria-hidden="true">
          {(['check', 'lock', 'trophy', 'home', 'review', 'user', 'info', 'alert'] as const).map(
            (name) => (
              <Icon key={name} name={name} className={styles.iconSample} />
            ),
          )}
        </div>
      </Section>

      <Section title="Pilihan jawaban (L01)">
        <ChoiceDemo />
      </Section>

      <Section title="Pilihan vertikal (L03)">
        <div className={styles.stack}>
          <ChoiceButton state="idle">Itu payung.</ChoiceButton>
          <ChoiceButton state="selected">Ini tas.</ChoiceButton>
          <ChoiceButton state="correct">Ini buku.</ChoiceButton>
          <ChoiceButton state="wrong">Itu buku.</ChoiceButton>
          <ChoiceButton state="disabled" lang="ja">
            それはかさです。
          </ChoiceButton>
        </div>
      </Section>

      <Section title="Progres">
        <ProgressDemo />
        <div className={styles.row}>
          <ProgressRing value={0.5} size={72} tone="streak" label="Target harian">
            <span>1/2</span>
          </ProgressRing>
          <ProgressRing value={1} size={72} tone="success" label="Target harian">
            <Icon name="check" strokeWidth={3} className={styles.ringSuccess} />
          </ProgressRing>
          <ProgressRing value={0.65} size={72} tone="done" label="Menuju tahap berikutnya">
            <Paw size={30} className={styles.pawDone} />
          </ProgressRing>
        </div>
      </Section>

      <Section title="Paw">
        <div className={styles.row}>
          {[16, 24, 32, 48].map((size) => (
            <Paw key={size} size={size} className={styles.pawBrand} />
          ))}
          <Paw size={32} className={styles.pawStreak} label="Streak" />
          <Paw size={32} className={styles.pawDone} label="Selesai" />
        </div>
        <span className={styles.caption}>Huruf dikuasai: jari terisi dari level 2 sampai 5</span>
        <div className={styles.kanaLevels}>
          {[1, 2, 3, 4, 5, 6].map((level) => (
            <div key={level} className={styles.kanaCell}>
              <Jp className={styles.kanaGlyph}>さ</Jp>
              <span className={styles.kanaRomaji}>sa</span>
              <Paw
                size={20}
                filled={level - 1}
                className={styles.pawDone}
                label={level === 6 ? 'Dikuasai' : `Level ${level}`}
              />
            </div>
          ))}
        </div>
      </Section>

      <Section title="Kucing">
        <div className={styles.catLineup}>
          {CAT_STAGES.map((stage) => (
            <figure key={stage} className={styles.catFigure}>
              <Cat stage={stage} size={catSizes[stage]} label={t.cat.stageLong[stage]} />
              <figcaption>{t.cat.stage[stage]}</figcaption>
            </figure>
          ))}
        </div>
        <MoodDemo />
        <GrowthDemo />
      </Section>

      <Section title="Kartu">
        <Card title="Ulangan">
          <p>12 item siap diulang</p>
          <Button variant="secondary" block>
            Mulai ulangan
          </Button>
        </Card>
        <Card>
          <p className={styles.muted}>{t.home.reviewEmpty}</p>
        </Card>
      </Section>

      <Section title="Kerangka memuat">
        <Card aria-busy="true" aria-label={t.common.loading}>
          <div className={styles.row}>
            <Skeleton circle width={56} />
            <div className={styles.skeletonLines}>
              <Skeleton width="70%" />
              <Skeleton width="45%" height={13} />
            </div>
          </div>
          <Skeleton height={44} />
        </Card>
      </Section>

      <Section title="Lembar bawah dan modal">
        <OverlayDemo />
      </Section>
    </main>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{title}</h2>
      {children}
    </section>
  )
}

function Swatch({ name }: { name: string }) {
  return (
    <div className={styles.swatch}>
      <span
        className={styles.swatchColor}
        style={{ '--swatch': `var(--${name})` } as CSSProperties}
      />
      <span className={styles.swatchName}>{name}</span>
    </div>
  )
}

function LoadingButtonDemo() {
  const [loading, setLoading] = useState(false)
  return (
    <Button
      block
      variant="secondary"
      loading={loading}
      onClick={() => {
        setLoading(true)
        window.setTimeout(() => setLoading(false), 1500)
      }}
    >
      Lanjut dengan Google (simulasi)
    </Button>
  )
}

function ChoiceDemo() {
  const answer = 'a'
  const [selected, setSelected] = useState<string | null>(null)
  const [checked, setChecked] = useState(false)

  const stateOf = (choice: string): ChoiceState => {
    if (!checked) return choice === selected ? 'selected' : 'idle'
    if (choice === answer) return 'correct'
    if (choice === selected) return 'wrong'
    return 'disabled'
  }

  return (
    <div className={styles.stack}>
      <div className={styles.prompt}>
        <Jp size="kana">あ</Jp>
      </div>
      <div className={styles.grid}>
        {kanaChoices.map((choice, index) => (
          <ChoiceButton
            key={choice}
            align="center"
            shortcut={index + 1}
            state={stateOf(choice)}
            onClick={() => setSelected(choice)}
          >
            <span className={styles.romaji}>{choice}</span>
          </ChoiceButton>
        ))}
      </div>
      {checked ? (
        <Button
          block
          variant={selected === answer ? 'success' : 'danger'}
          onClick={() => {
            setSelected(null)
            setChecked(false)
          }}
        >
          {t.common.continue}
        </Button>
      ) : (
        <Button block disabled={!selected} onClick={() => setChecked(true)}>
          {t.common.check}
        </Button>
      )}
    </div>
  )
}

function ProgressDemo() {
  const [value, setValue] = useState(0.3)
  return (
    <div className={styles.stack}>
      <ProgressBar value={value} label={t.lesson.progressLabel} />
      <ProgressBar value={value} label={t.lesson.progressLabel} tone="primary" />
      <div className={styles.grid}>
        <Button variant="secondary" onClick={() => setValue((v) => Math.max(0, v - 0.1))}>
          −10%
        </Button>
        <Button variant="secondary" onClick={() => setValue((v) => Math.min(1, v + 0.1))}>
          +10%
        </Button>
      </div>
    </div>
  )
}

function MoodDemo() {
  const [stage, setStage] = useState<CatStage>('anak')
  return (
    <Card>
      <div className={styles.moodRow}>
        {CAT_MOODS.map((mood) => (
          <figure key={mood} className={styles.catFigure}>
            <Cat stage={stage} mood={mood} size={60} />
            <figcaption>{moodNames[mood]}</figcaption>
          </figure>
        ))}
      </div>
      <div className={styles.chips} role="group" aria-label="Pilih bentuk kucing">
        {CAT_STAGES.map((item) => (
          <button
            key={item}
            type="button"
            className={styles.chip}
            aria-pressed={item === stage}
            onClick={() => setStage(item)}
          >
            <Cat stage={item} face size={22} animated={false} label="" />
            {t.cat.stage[item]}
          </button>
        ))}
      </div>
    </Card>
  )
}

function GrowthDemo() {
  const [xp, setXp] = useState(1240)
  const growth = catGrowth(xp)
  return (
    <Card className={styles.growth}>
      <div className={styles.growthTop}>
        <Cat stage={growth.stage} size={120} />
        <div className={styles.stack}>
          <span className={styles.typeHeading}>
            {t.cat.stageLong[growth.stage]} · {t.cat.age(growth.ageMonths)}
          </span>
          <span className={styles.muted}>{xpFormat.format(xp)} XP</span>
        </div>
      </div>
      <ProgressBar value={growth.progressToNext} label="Menuju bentuk berikutnya" tone="primary" />
      <span className={styles.typeSmall}>
        {growth.next
          ? t.cat.toNextStage(xpFormat.format(growth.xpToNext), t.cat.stageLong[growth.next])
          : t.cat.maxStage}
      </span>
      <label className={styles.slider}>
        <span className={styles.caption}>Coba geser XP</span>
        <input
          type="range"
          min={0}
          max={36000}
          step={20}
          value={xp}
          onChange={(event) => setXp(Number(event.target.value))}
        />
      </label>
    </Card>
  )
}

const lessons = [
  { title: 'Vokal あいうえお', status: 'Selesai', minutes: 6 },
  { title: 'Baris かきくけこ', status: 'Berikutnya', minutes: 7 },
  { title: 'Dengar', status: 'Terkunci', minutes: 5 },
  { title: 'Campur', status: 'Terkunci', minutes: 6 },
]

function OverlayDemo() {
  const [sheetOpen, setSheetOpen] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <div className={styles.stack}>
      <Button variant="secondary" block onClick={() => setSheetOpen(true)}>
        Buka lembar bawah
      </Button>
      <Button variant="secondary" block onClick={() => setModalOpen(true)}>
        Buka modal konfirmasi
      </Button>

      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="H1 · Kenalan dengan Bahasa Jepang"
        footer={
          <Button block onClick={() => setSheetOpen(false)}>
            {t.common.resume}
          </Button>
        }
      >
        <p className={styles.muted}>
          Mengenal tiga aksara Jepang dan membaca vokal serta baris ka.
        </p>
        <ul className={styles.lessonList}>
          {lessons.map((lesson) => (
            <li key={lesson.title} className={styles.lessonItem}>
              <span>{lesson.title}</span>
              <span className={styles.typeSmall}>
                {lesson.status} · {lesson.minutes} mnt
              </span>
            </li>
          ))}
        </ul>
      </BottomSheet>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        showClose={false}
        role="alertdialog"
        title={t.lesson.exitTitle}
        actions={
          <>
            <Button block onClick={() => setModalOpen(false)}>
              {t.lesson.exitStay}
            </Button>
            <Button block variant="ghost" onClick={() => setModalOpen(false)}>
              {t.lesson.exitLeave}
            </Button>
          </>
        }
      >
        <div className={styles.modalCat}>
          <Cat stage="anak" mood="sad" size={110} />
        </div>
        <p>{t.lesson.exitBody}</p>
      </Modal>
    </div>
  )
}

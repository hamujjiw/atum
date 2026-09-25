import { useState, type ReactNode } from 'react'
import {
  BottomSheet,
  Button,
  Card,
  ChoiceButton,
  Icon,
  IconButton,
  Jp,
  Modal,
  ProgressBar,
  ProgressRing,
  Skeleton,
  type ChoiceState,
} from '@/components/ui'
import { t } from '@/strings/id'
import styles from './ComponentGallery.module.css'

/*
 * Halaman pengembangan untuk mencoba komponen dasar (PRD Bagian 15 langkah 2).
 * Teks contoh di sini bukan teks antarmuka produk, jadi sengaja tidak masuk ke strings/id.ts.
 */

const colorTokens = [
  'primary',
  'primary-dark',
  'primary-strong',
  'secondary',
  'background',
  'surface',
  'text',
  'text-muted',
  'success',
  'success-strong',
  'error',
  'error-strong',
  'warning',
  'locked',
  'border',
]

const kanaChoices = ['a', 'i', 'u', 'o']

export function ComponentGallery() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Jp className={styles.logo}>{t.app.logo}</Jp>
        <h1 className={styles.pageTitle}>Galeri komponen</h1>
        <p className={styles.muted}>
          Fondasi tampilan Fase 1. Semua nilai diambil dari design token.
        </p>
      </header>

      <Section title="Warna">
        <div className={styles.swatches}>
          {colorTokens.map((name) => (
            <div key={name} className={styles.swatch}>
              <span className={styles.swatchColor} style={{ background: `var(--color-${name})` }} />
              <code className={styles.swatchName}>{name}</code>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Tipografi">
        <p className={styles.typeTitle}>Judul layar 22 px</p>
        <p className={styles.typeCardTitle}>Judul kartu 18 px</p>
        <p>Teks isi 16 px untuk penjelasan singkat.</p>
        <p className={styles.typeSmall}>Label kecil 13 px</p>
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
            Saya sudah punya akun
          </Button>
          <div className={styles.row}>
            <Button variant="success">{t.common.continue}</Button>
            <Button variant="danger">{t.common.continue}</Button>
          </div>
          <Button block disabled>
            {t.common.check}
          </Button>
          <LoadingButtonDemo />
          <Button variant="ghost">Nanti saja</Button>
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

      <Section title="Bilah progres">
        <ProgressDemo />
      </Section>

      <Section title="Cincin progres">
        <div className={styles.row}>
          <ProgressRing value={0.5} size={72} label="Target harian">
            <span className={styles.ringText}>1/2</span>
          </ProgressRing>
          <ProgressRing value={1} size={72} tone="success" label="Target harian">
            <Icon name="check" strokeWidth={3} className={styles.ringSuccess} />
          </ProgressRing>
          <ProgressRing value={0.35} size={80} strokeWidth={6}>
            <span className={styles.nodeDemo}>
              <Jp>あ</Jp>
            </span>
          </ProgressRing>
        </div>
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
      <div className={styles.row}>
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

const lessons = [
  { title: 'Vokal あいうえお', status: 'Selesai', minutes: 6 },
  { title: 'Latihan vokal', status: 'Berikutnya', minutes: 5 },
  { title: 'Baris かきくけこ', status: 'Terkunci', minutes: 7 },
  { title: 'Ulangan unit H1', status: 'Terkunci', minutes: 8 },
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
        <p>{t.lesson.exitBody}</p>
      </Modal>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { useListenOnce } from '@/components/exam/useListenOnce'
import { Button, Icon, IconButton } from '@/components/ui'
import { isPaidPath } from '@/domain/access'
import {
  BUKU_JFT_PARTS,
  loadBukuJft,
  type BukuJftLine,
  type BukuJftSpeaker,
} from '@/domain/bukuJft'
import type { ListenStep } from '@/domain/examMode'
import { usePaidLock } from '@/hooks/useAccess'
import { useAskLock } from '@/hooks/useAskLock'
import { useAsync } from '@/hooks/useAsync'
import { cx } from '@/lib/cx'
import PaidLocked from '@/screens/plans/PaidLocked'
import { audioService } from '@/services'
import { course } from '@/services/local/contentService'
import { localeService, type Locale } from '@/services/local/localeService'
import { t as enStrings } from '@/strings/en'
import { t as idStrings } from '@/strings/id'
import styles from './ListenBook.module.css'
import { RubyText } from './RubyText'

const speakerName = (who: BukuJftSpeaker) => who.charAt(0).toUpperCase() + who.slice(1)

const stepsOf = (lines: { who: BukuJftSpeaker; kana: string }[]): ListenStep[] =>
  lines.map(({ who, kana }) => (who === 'guide' ? { text: kana } : { text: kana, speaker: who }))

const NO_STEPS: ListenStep[] = []

/**
 * Halaman dengar Buku JFT `/dengar/jft-NN`, dibuka dari kode QR di buku tanpa akun. Bab 1 gratis, bab lain mengikuti
 * kunci paket. Bahasanya mengikuti bukunya (Indonesia) kecuali pengunjung memilih Inggris di aplikasi.
 */
export function ListenJftScreen() {
  const { pawId: chapterId } = useParams()
  const { hash, pathname } = useLocation()
  const paid = !usePaidLock().canOpenPath(pathname)
  useAskLock(isPaidPath(course, pathname))
  const loaded = useAsync(
    async () => (paid ? null : ((await loadBukuJft()).find(({ id }) => id === chapterId) ?? null)),
    [chapterId, paid],
  )
  const chapter = paid ? null : loaded.data
  const locale: Locale = localeService.explicitLocale === 'en' ? 'en' : 'id'
  const strings = locale === 'en' ? enStrings : idStrings
  const { bukuJft: copy, bukuPaw: shared } = strings

  // Percakapan dan soal mendengar diputar berurutan; `turn` membuat ketukan berikutnya mulai dari awal lagi.
  const [playing, setPlaying] = useState<{ id: string; turn: number; steps: ListenStep[] } | null>(
    null,
  )
  const { step, done } = useListenOnce(
    playing && `${playing.id}-${playing.turn}`,
    playing?.steps ?? NO_STEPS,
  )
  const active = playing && !done ? playing.id : null
  const toggle = (id: string, steps: ListenStep[]) =>
    setPlaying((current) => (active === id ? null : { id, turn: (current?.turn ?? 0) + 1, steps }))
  const playOne = (line: BukuJftLine, slow = false, speaker?: BukuJftSpeaker) => {
    setPlaying(null)
    audioService.play(line.kana, {
      slow,
      ...(speaker && speaker !== 'guide' && !slow && { speaker }),
    })
  }

  useEffect(() => {
    document.documentElement.lang = locale
    return () => {
      document.documentElement.lang = localeService.locale
    }
  }, [locale])

  useEffect(() => {
    if (!chapter) return
    audioService.preload([
      ...chapter.groups.flatMap(({ words }) =>
        words.flatMap((word) => [{ text: word.kana }, { text: word.example.kana }]),
      ),
      ...chapter.phrases.map(({ kana }) => ({ text: kana })),
      ...stepsOf(chapter.dialog),
    ])
  }, [chapter])

  useEffect(() => () => audioService.stop(), [])

  useEffect(() => {
    if (hash && chapter) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start' })
  }, [hash, chapter])

  if (paid) return <PaidLocked />

  if (!chapter) {
    const failed = loaded.status === 'failed'
    const loading = loaded.status === 'loading'
    return (
      <main className={styles.missing} aria-busy={loading}>
        <Icon name="headphones" size={36} />
        <p className={styles.missingBody}>
          {loading
            ? strings.common.loading
            : failed
              ? strings.lesson.offline
              : shared.listenMissingBody}
        </p>
        {!loading && (
          <div className={styles.missingActions}>
            {failed && <Button onClick={loaded.retry}>{strings.common.retry}</Button>}
            <Link to="/buku-jft" className={styles.linkReset}>
              <Button variant="secondary">{copy.allBooks}</Button>
            </Link>
          </div>
        )}
      </main>
    )
  }

  const part = BUKU_JFT_PARTS.find(({ to }) => chapter.number <= to) ?? BUKU_JFT_PARTS[0]
  const sounds = (line: BukuJftLine, speaker?: BukuJftSpeaker) => (
    <div className={styles.audioButtons}>
      <IconButton
        icon="volume"
        label={shared.listenPlay(line.kana)}
        onClick={() => playOne(line, false, speaker)}
      />
      <IconButton
        icon="turtle"
        label={shared.listenSlow(line.kana)}
        onClick={() => playOne(line, true)}
      />
    </div>
  )

  return (
    <div className={styles.screen} data-tahap={part.tahap}>
      <header className={styles.banner}>
        <div className={styles.bannerInner}>
          <h1 className={styles.title}>{copy.listenTitle(chapter.number)}</h1>
          <p className={styles.subtitle}>{chapter.title[locale]}</p>
          <p className={styles.intro}>{copy.listenIntro}</p>
          <nav className={styles.pills} aria-label={copy.title}>
            <a href="#kosakata" className={styles.pill}>
              {shared.listenNav.vocab}
            </a>
            <a href="#percakapan" className={styles.pill}>
              {shared.listenNav.dialog}
            </a>
            <a href="#soal" className={styles.pill}>
              {copy.exam}
            </a>
          </nav>
        </div>
      </header>

      <main className={cx(styles.main, styles.wide)}>
        <section id="kosakata" className={styles.section}>
          <h2 className={styles.sectionTitle}>{shared.listenNav.vocab}</h2>
          <div className={styles.columns}>
            {chapter.groups.map((group) => (
              <div key={group.title} className={styles.group}>
                <h3 className={styles.groupTitle}>{group.title}</h3>
                <ul className={styles.cards}>
                  {group.words.map((word) => (
                    <li key={word.kana} className={cx(styles.card, styles.stacked)}>
                      <div className={styles.cardRow}>
                        <div className={styles.cardText}>
                          <RubyText text={word.jp} className={styles.jp} />
                          <span className={styles.meaning}>{word[locale]}</span>
                        </div>
                        {sounds(word)}
                      </div>
                      <div className={cx(styles.cardRow, styles.example)}>
                        <div className={styles.cardText}>
                          <RubyText text={word.example.jp} className={styles.jpSmall} />
                          <span className={styles.meaning}>{word.example[locale]}</span>
                        </div>
                        {sounds(word.example)}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>{copy.phrases}</h2>
          <ul className={cx(styles.cards, styles.columns)}>
            {chapter.phrases.map((phrase) => (
              <li key={phrase.kana} className={styles.card}>
                <div className={styles.cardText}>
                  <RubyText text={phrase.jp} className={styles.jpSmall} />
                  <span className={styles.meaning}>{phrase[locale]}</span>
                </div>
                {sounds(phrase)}
              </li>
            ))}
          </ul>
        </section>

        <div className={styles.columns}>
          <section id="percakapan" className={styles.section}>
            <h2 className={styles.sectionTitle}>{shared.listenNav.dialog}</h2>
            <Button
              variant="secondary"
              block
              icon={<Icon name={active === 'dialog' ? 'close' : 'volume'} size={18} />}
              onClick={() => toggle('dialog', stepsOf(chapter.dialog))}
            >
              {active === 'dialog' ? copy.stop : copy.playDialog}
            </Button>
            <ul className={styles.cards}>
              {chapter.dialog.map((line, index) => (
                <li
                  key={index}
                  className={cx(
                    styles.card,
                    active === 'dialog' && step === index && styles.speaking,
                  )}
                >
                  <div className={styles.cardText}>
                    <span className={styles.speaker}>{speakerName(line.who)}</span>
                    <RubyText text={line.jp} className={styles.jpSmall} />
                    <span className={styles.meaning}>{line[locale]}</span>
                  </div>
                  {sounds(line, line.who)}
                </li>
              ))}
            </ul>
          </section>

          <section id="soal" className={styles.section}>
            <h2 className={styles.sectionTitle}>{copy.exam}</h2>
            <p className={styles.hint}>{copy.examHint}</p>
            <ul className={styles.cards}>
              {chapter.listening.map((question) => {
                const id = `soal-${question.number}`
                return (
                  <li key={id} className={cx(styles.card, active === id && styles.speaking)}>
                    <div className={styles.cardText}>
                      <span className={styles.speaker}>{copy.question(question.number)}</span>
                      <span className={styles.ask}>{question.ask}</span>
                    </div>
                    <div className={styles.audioButtons}>
                      <IconButton
                        icon={active === id ? 'close' : 'volume'}
                        label={active === id ? copy.stop : copy.playQuestion(question.number)}
                        onClick={() => toggle(id, stepsOf(question.lines))}
                      />
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        </div>

        <footer className={styles.footer}>
          <Link to="/buku-jft" className={styles.linkReset}>
            <Button variant="secondary">{copy.allBooks}</Button>
          </Link>
          <Link to="/" className={styles.linkReset}>
            <Button>{shared.openApp}</Button>
          </Link>
        </footer>
      </main>
    </div>
  )
}

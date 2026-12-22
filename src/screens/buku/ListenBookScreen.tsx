import { useEffect, useMemo } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { Button, Icon, IconButton, Jp } from '@/components/ui'
import { loadBukuPawManifestById, type BukuPawVocabItem } from '@/domain/bukuPaw'
import { isPaidPath } from '@/domain/access'
import { citiesOf, HIDDEN_CITIES, isUpcomingLevel } from '@/domain/city'
import { pawCityOf } from '@/domain/pawMap'
import { isOneMora, moraLetter } from '@/domain/voice'
import { usePaidLock } from '@/hooks/useAccess'
import { useAskLock } from '@/hooks/useAskLock'
import { useAdmin } from '@/hooks/useAdmin'
import { useAsync } from '@/hooks/useAsync'
import PaidLocked from '@/screens/plans/PaidLocked'
import { audioService } from '@/services'
import { course } from '@/services/local/contentService'
import { localeService, type Locale } from '@/services/local/localeService'
import { t as enStrings } from '@/strings/en'
import { t as idStrings } from '@/strings/id'
import styles from './ListenBook.module.css'

const endSentence = (text: string) => (/[。？！?!]$/.test(text) ? text : `${text}。`)

const wordAudio = (word: BukuPawVocabItem) =>
  word.kanji && isOneMora(word.jp) && moraLetter(word.jp, true) !== word.jp
    ? { text: word.jp, speaker: 'kana' as const }
    : { text: word.jp }

/**
 * Halaman dengar publik `/dengar/:pawId` (terbuka tanpa akun; Paw di luar yang gratis mengikuti kunci paket):
 * diakses lewat pindai kode QR di Buku Paw berbahasa Indonesia. Tampil dalam bahasa Indonesia
 * kecuali pengunjung sudah memilih bahasa Inggris di aplikasi, dan memutar klip audio yang tersedia
 * lewat `audioService` (otomatis memakai suara perangkat bila kalimat belum memiliki klip rekaman).
 */
export function ListenBookScreen() {
  const { pawId } = useParams()
  const { hash, pathname } = useLocation()
  const paid = !usePaidLock().canOpenPath(pathname)
  useAskLock(isPaidPath(course, pathname))
  const admin = useAdmin()
  const cityId = pawId ? pawCityOf(pawId) : null
  const level = cityId ? (citiesOf(course).find((c) => c.id === cityId)?.jlptLevel ?? '') : ''
  const unreleased =
    cityId !== null && (isUpcomingLevel(level) || (!admin && HIDDEN_CITIES.includes(cityId)))
  const blocked = paid || unreleased
  const loaded = useAsync(
    () => (!pawId || blocked ? Promise.resolve(null) : loadBukuPawManifestById(pawId)),
    [pawId, blocked],
  )
  const entry = blocked ? null : loaded.data
  const locale: Locale = localeService.explicitLocale === 'en' ? 'en' : 'id'
  const strings = locale === 'en' ? enStrings : idStrings
  const copy = strings.bukuPaw

  const vocabGroups = useMemo(() => {
    if (!entry) return []
    const grouped = new Map<string, BukuPawVocabItem[]>()
    for (const word of entry.vocab) {
      const list = grouped.get(word.group) ?? []
      list.push(word)
      grouped.set(word.group, list)
    }
    return [...grouped.entries()]
  }, [entry])

  useEffect(() => {
    document.documentElement.lang = locale
    return () => {
      document.documentElement.lang = localeService.locale
    }
  }, [locale])

  useEffect(() => {
    if (!entry) return
    audioService.preload([
      ...entry.vocab.map(wordAudio),
      ...entry.patterns.flatMap((p) => p.examples.map((e) => e.jp)),
      ...entry.dialog.lines.map((l) => l.jp),
    ])
  }, [entry])

  useEffect(() => () => audioService.stop(), [pawId])

  useEffect(() => {
    if (!hash || !entry) return
    const target = document.getElementById(hash.slice(1))
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [hash, pawId, entry])

  if (paid) return <PaidLocked />

  if (loaded.status === 'loading') {
    return (
      <main className={styles.missing} aria-busy="true" aria-label={strings.common.loading}>
        <Icon name="headphones" size={36} />
        <p className={styles.missingBody}>{strings.common.loading}</p>
      </main>
    )
  }

  if (loaded.status === 'failed') {
    return (
      <main className={styles.missing}>
        <Icon name="headphones" size={36} />
        <p className={styles.missingBody}>{strings.lesson.offline}</p>
        <div className={styles.missingActions}>
          <Button onClick={loaded.retry}>{strings.common.retry}</Button>
          <Link to="/buku-paw" className={styles.linkReset}>
            <Button variant="secondary">{copy.allBooks}</Button>
          </Link>
        </div>
      </main>
    )
  }

  if (!entry) {
    return (
      <main className={styles.missing}>
        <Icon name="headphones" size={36} />
        <h1 className={styles.missingTitle}>{copy.listenMissingTitle}</h1>
        <p className={styles.missingBody}>{copy.listenMissingBody}</p>
        <div className={styles.missingActions}>
          <Link to="/buku-paw" className={styles.linkReset}>
            <Button variant="secondary">{copy.allBooks}</Button>
          </Link>
          <Link to="/" className={styles.linkReset}>
            <Button>{copy.openApp}</Button>
          </Link>
        </div>
      </main>
    )
  }

  return (
    <div className={styles.screen} data-tahap={entry.tahap}>
      <header className={styles.banner}>
        <div className={styles.bannerInner}>
          <span className={styles.series}>{entry.series}</span>
          <h1 className={styles.title}>{copy.listenTitle(entry.number)}</h1>
          <p className={styles.subtitle}>{entry.title}</p>
          <p className={styles.intro}>{copy.listenIntro}</p>
          <nav className={styles.pills} aria-label={copy.title}>
            <a href="#kosakata" className={styles.pill}>
              {copy.listenNav.vocab}
            </a>
            <a href="#pola" className={styles.pill}>
              {copy.listenNav.patterns}
            </a>
            <a href="#percakapan" className={styles.pill}>
              {copy.listenNav.dialog}
            </a>
          </nav>
        </div>
      </header>

      <main className={styles.main}>
        <section id="kosakata" className={styles.section}>
          <h2 className={styles.sectionTitle}>{copy.listenNav.vocab}</h2>
          {vocabGroups.map(([groupName, words]) => (
            <div key={groupName} className={styles.group}>
              <h3 className={styles.groupTitle}>{groupName}</h3>
              <ul className={styles.cards}>
                {words.map((word) => (
                  <li key={word.key} className={styles.card}>
                    <div className={styles.cardText}>
                      <div className={styles.jpRow}>
                        <Jp className={styles.jp}>{word.jp}</Jp>
                        {word.kanji && <Jp className={styles.kanji}>{word.kanji}</Jp>}
                      </div>
                      <span className={styles.meaning}>{word[locale]}</span>
                    </div>
                    <div className={styles.audioButtons}>
                      <IconButton
                        icon="volume"
                        label={copy.listenPlay(word.jp)}
                        onClick={() => {
                          const target = wordAudio(word)
                          audioService.play(
                            target.text,
                            target.speaker ? { speaker: target.speaker } : undefined,
                          )
                        }}
                      />
                      <IconButton
                        icon="turtle"
                        label={copy.listenSlow(word.jp)}
                        onClick={() => {
                          const target = wordAudio(word)
                          audioService.play(target.text, {
                            slow: true,
                            ...(target.speaker ? { speaker: target.speaker } : {}),
                          })
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section id="pola" className={styles.section}>
          <h2 className={styles.sectionTitle}>{copy.listenNav.patterns}</h2>
          {entry.patterns.map((pattern) => (
            <div key={pattern.key} className={styles.group}>
              <h3 className={styles.groupTitle}>{pattern.heading}</h3>
              <ul className={styles.cards}>
                {pattern.examples.map((example) => (
                  <li key={example.jp} className={styles.card}>
                    <div className={styles.cardText}>
                      <Jp className={styles.jp}>{endSentence(example.jp)}</Jp>
                      <span className={styles.meaning}>{example[locale]}</span>
                    </div>
                    <div className={styles.audioButtons}>
                      <IconButton
                        icon="volume"
                        label={copy.listenPlay(example.jp)}
                        onClick={() => audioService.play(example.jp)}
                      />
                      <IconButton
                        icon="turtle"
                        label={copy.listenSlow(example.jp)}
                        onClick={() => audioService.play(example.jp, { slow: true })}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section id="percakapan" className={styles.section}>
          <h2 className={styles.sectionTitle}>
            {copy.listenNav.dialog}: {entry.dialog.title}
          </h2>
          <ul className={styles.cards}>
            {entry.dialog.lines.map((line, index) => (
              <li key={`${line.who}-${index}`} className={styles.card}>
                <div className={styles.cardText}>
                  <span className={styles.speaker}>{line.who}</span>
                  <Jp className={styles.jp}>{endSentence(line.jp)}</Jp>
                  <span className={styles.meaning}>{line[locale]}</span>
                </div>
                <div className={styles.audioButtons}>
                  <IconButton
                    icon="volume"
                    label={copy.listenPlay(line.jp)}
                    onClick={() => audioService.play(line.jp)}
                  />
                  <IconButton
                    icon="turtle"
                    label={copy.listenSlow(line.jp)}
                    onClick={() => audioService.play(line.jp, { slow: true })}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <footer className={styles.footer}>
          <Link to="/buku-paw" className={styles.linkReset}>
            <Button variant="secondary">{copy.allBooks}</Button>
          </Link>
          <Link to="/" className={styles.linkReset}>
            <Button>{copy.openApp}</Button>
          </Link>
        </footer>
      </main>
    </div>
  )
}

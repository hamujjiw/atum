import { useEffect, useMemo } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { Button, Icon, IconButton, Jp } from '@/components/ui'
import { bukuPawManifestById, type BukuPawVocabItem } from '@/domain/bukuPaw'
import { audioService } from '@/services'
import { localeService } from '@/services/local/localeService'
import { t } from '@/strings'
import styles from './ListenBook.module.css'

/**
 * Halaman dengar publik `/dengar/:pawId` (terbuka tanpa akun):
 * diakses lewat pindai kode QR di Buku Paw. Memutar klip audio yang tersedia lewat `audioService`
 * dan otomatis memakai suara perangkat bila kalimat belum memiliki klip rekaman.
 */
export function ListenBookScreen() {
  const { pawId } = useParams()
  const { hash } = useLocation()
  const entry = bukuPawManifestById(pawId)
  const locale = localeService.locale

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
    if (!entry) return
    audioService.preload([
      ...entry.vocab.map((w) => w.jp),
      ...entry.patterns.flatMap((p) => p.examples.map((e) => e.jp)),
      ...entry.dialog.lines.map((l) => l.jp),
    ])
  }, [entry])

  useEffect(() => {
    if (!hash) return
    const target = document.getElementById(hash.slice(1))
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [hash, pawId])

  if (!entry) {
    return (
      <main className={styles.missing}>
        <Icon name="headphones" size={36} />
        <h1 className={styles.missingTitle}>{t.bukuPaw.listenMissingTitle}</h1>
        <p className={styles.missingBody}>{t.bukuPaw.listenMissingBody}</p>
        <div className={styles.missingActions}>
          <Link to="/buku-paw" className={styles.linkReset}>
            <Button variant="secondary">{t.bukuPaw.allBooks}</Button>
          </Link>
          <Link to="/" className={styles.linkReset}>
            <Button>{t.bukuPaw.openApp}</Button>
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
          <h1 className={styles.title}>{t.bukuPaw.listenTitle(entry.number)}</h1>
          <p className={styles.subtitle}>{entry.title}</p>
          <p className={styles.intro}>{t.bukuPaw.listenIntro}</p>
          <nav className={styles.pills} aria-label={t.bukuPaw.title}>
            <a href="#kosakata" className={styles.pill}>
              {t.bukuPaw.listenNav.vocab}
            </a>
            <a href="#pola" className={styles.pill}>
              {t.bukuPaw.listenNav.patterns}
            </a>
            <a href="#percakapan" className={styles.pill}>
              {t.bukuPaw.listenNav.dialog}
            </a>
          </nav>
        </div>
      </header>

      <main className={styles.main}>
        <section id="kosakata" className={styles.section}>
          <h2 className={styles.sectionTitle}>{t.bukuPaw.listenNav.vocab}</h2>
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
                        label={t.bukuPaw.listenPlay(word.jp)}
                        onClick={() => audioService.play(word.jp)}
                      />
                      <IconButton
                        icon="turtle"
                        label={t.bukuPaw.listenSlow(word.jp)}
                        onClick={() => audioService.play(word.jp, { slow: true })}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section id="pola" className={styles.section}>
          <h2 className={styles.sectionTitle}>{t.bukuPaw.listenNav.patterns}</h2>
          {entry.patterns.map((pattern) => (
            <div key={pattern.key} className={styles.group}>
              <h3 className={styles.groupTitle}>{pattern.heading}</h3>
              <ul className={styles.cards}>
                {pattern.examples.map((example) => (
                  <li key={example.jp} className={styles.card}>
                    <div className={styles.cardText}>
                      <Jp className={styles.jp}>{example.jp}。</Jp>
                      <span className={styles.meaning}>{example[locale]}</span>
                    </div>
                    <div className={styles.audioButtons}>
                      <IconButton
                        icon="volume"
                        label={t.bukuPaw.listenPlay(example.jp)}
                        onClick={() => audioService.play(example.jp)}
                      />
                      <IconButton
                        icon="turtle"
                        label={t.bukuPaw.listenSlow(example.jp)}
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
            {t.bukuPaw.listenNav.dialog} · {entry.dialog.title}
          </h2>
          <ul className={styles.cards}>
            {entry.dialog.lines.map((line, index) => (
              <li key={`${line.who}-${index}`} className={styles.card}>
                <div className={styles.cardText}>
                  <span className={styles.speaker}>{line.who}</span>
                  <Jp className={styles.jp}>{line.jp}。</Jp>
                  <span className={styles.meaning}>{line[locale]}</span>
                </div>
                <div className={styles.audioButtons}>
                  <IconButton
                    icon="volume"
                    label={t.bukuPaw.listenPlay(line.jp)}
                    onClick={() => audioService.play(line.jp)}
                  />
                  <IconButton
                    icon="turtle"
                    label={t.bukuPaw.listenSlow(line.jp)}
                    onClick={() => audioService.play(line.jp, { slow: true })}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <footer className={styles.footer}>
          <Link to="/buku-paw" className={styles.linkReset}>
            <Button variant="secondary">{t.bukuPaw.allBooks}</Button>
          </Link>
          <Link to="/" className={styles.linkReset}>
            <Button>{t.bukuPaw.openApp}</Button>
          </Link>
        </footer>
      </main>
    </div>
  )
}

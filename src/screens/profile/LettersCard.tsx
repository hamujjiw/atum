import { useState } from 'react'
import { useNavigate } from 'react-router'
import page from '@/components/app/Page.module.css'
import { BottomSheet, Button, Icon } from '@/components/ui'
import { tahapOf } from '@/domain/city'
import { letterProgress, type LetterScript } from '@/domain/letters'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useLetters } from '@/hooks/useLetters'
import { cx } from '@/lib/cx'
import { course } from '@/services/local/contentService'
import { t } from '@/strings'
import { Envelope } from '../letter/Envelope'
import styles from './Profile.module.css'

const senderName = (letter: LetterScript) =>
  letter.sender === 'bersama' ? t.letters.together : t.mascots[letter.sender].name

/** Nomor tahap yang tampil untuk tahap pemicu surat. */
function tahapNumber(letter: LetterScript): number {
  const stage = course.stages.find((candidate) => candidate.id === letter.stage)
  return stage ? tahapOf(stage) : letter.stage
}

/** Kartu Surat di Profil: amplop surat yang sudah terbuka, dan lembar bawah berisi semua surat. */
export function LettersCard() {
  const navigate = useNavigate()
  const admin = useAdmin()
  const { progress } = useAppState()
  const { letters, unlocked } = useLetters()
  const [open, setOpen] = useState(false)
  if (letters.length === 0) return null

  const unlockedIds = new Set(unlocked.map((letter) => letter.id))
  const openable = (letter: LetterScript) => admin || unlockedIds.has(letter.id)
  const opened = (letter: LetterScript) =>
    letterProgress(progress, letter.id)?.openedAt !== undefined

  const read = (letter: LetterScript) => {
    setOpen(false)
    navigate(`/surat/${letter.id}`, { state: { from: 'profil' } })
  }

  return (
    <>
      <section className={page.card} aria-labelledby="surat">
        <div className={page.between}>
          <h2 id="surat" className={styles.cardTitle}>
            {t.letters.profileTitle}
          </h2>
          <span className={page.small}>{t.letters.count(unlocked.length)}</span>
        </div>
        {unlocked.length > 0 && (
          <ul className={styles.envelopes}>
            {unlocked.map((letter) => (
              <li key={letter.id}>
                <button
                  type="button"
                  className={styles.envelopeBtn}
                  aria-label={`${t.letters.from(senderName(letter))}${opened(letter) ? '' : `, ${t.letters.newLetter}`}`}
                  onClick={() => read(letter)}
                >
                  <Envelope sender={letter.sender} open={opened(letter)} size={64} />
                  {!opened(letter) && <span className={styles.envelopeDot} aria-hidden="true" />}
                </button>
              </li>
            ))}
          </ul>
        )}
        <Button variant="ghost" onClick={() => setOpen(true)}>
          {t.letters.seeAll}
        </Button>
      </section>

      <BottomSheet
        open={open}
        onClose={() => setOpen(false)}
        title={`${t.letters.profileTitle} · ${t.letters.count(unlocked.length)}`}
      >
        <ul className={styles.badgeList}>
          {letters.map((letter) => {
            const best = letterProgress(progress, letter.id)?.readMsBest
            const can = openable(letter)
            const locked = !unlockedIds.has(letter.id)
            const body = (
              <>
                <span className={styles.letterIcon} aria-hidden="true">
                  {locked ? (
                    <Icon name="lock" size={18} />
                  ) : (
                    <Envelope sender={letter.sender} open={opened(letter)} size={44} />
                  )}
                </span>
                <span className={page.grow}>
                  <span className={styles.badgeName}>{letter.title}</span>
                  <span className={page.micro}>
                    {t.letters.from(senderName(letter))} ·{' '}
                    {t.letters.stageLabel(tahapNumber(letter))}
                    {locked
                      ? ` · ${t.letters.locked(tahapNumber(letter))}`
                      : best !== undefined
                        ? ` · ${t.letters.bestShort(t.letters.duration(best))}`
                        : ''}
                  </span>
                </span>
              </>
            )
            return (
              <li key={letter.id}>
                {can ? (
                  <button
                    type="button"
                    className={cx(styles.badgeRow, styles.letterRow)}
                    onClick={() => read(letter)}
                  >
                    {body}
                    <Icon name="chevronRight" size={20} />
                  </button>
                ) : (
                  <div className={cx(styles.badgeRow, styles.badgeLocked)}>{body}</div>
                )}
              </li>
            )
          })}
        </ul>
      </BottomSheet>
    </>
  )
}

import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { CitySignPicker } from '@/components/app/CitySignPicker'
import pickerStyles from '@/components/app/CollectionPicker.module.css'
import page from '@/components/app/Page.module.css'
import { Segmented } from '@/components/app/Segmented'
import { BottomSheet, Button, Icon } from '@/components/ui'
import { citiesOf, cityOfStage, FIRST_CITY, tahapOf } from '@/domain/city'
import { letterProgress, type LetterScript } from '@/domain/letters'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useLetters } from '@/hooks/useLetters'
import { cx } from '@/lib/cx'
import { course } from '@/services/local/contentService'
import { t } from '@/strings'
import { Envelope } from '../letter/Envelope'
import styles from './Profile.module.css'

const ENVELOPE_PREVIEW = 6
const courseCities = citiesOf(course)
const cityMeta = (id: string) => courseCities.find((entry) => entry.id === id)

const senderName = (letter: LetterScript) =>
  letter.sender === 'bersama' ? t.letters.together : t.mascots[letter.sender].name

/** Nomor tahap yang tampil untuk tahap pemicu surat. */
function tahapNumber(letter: LetterScript): number {
  const stage = course.stages.find((candidate) => candidate.id === letter.stage)
  return stage ? tahapOf(stage) : letter.stage
}

function letterCityOf(letter: LetterScript): string {
  const stage = course.stages.find((candidate) => candidate.id === letter.stage)
  return stage ? cityOfStage(course, stage) : FIRST_CITY
}

/** Kartu Surat di Profil: amplop surat terbaru/belum dibaca, dan lembar bawah per level dan kota. */
export function LettersCard() {
  const navigate = useNavigate()
  const admin = useAdmin()
  const { progress, user } = useAppState()
  const { letters, unlocked } = useLetters()
  const [open, setOpen] = useState(false)
  const [selectedCity, setSelectedCity] = useState<string | null>(null)

  const letterCities = useMemo(() => {
    const ids = new Set(letters.map(letterCityOf))
    return courseCities
      .filter((entry) => ids.has(entry.id))
      .map((entry) => ({ value: entry.id, label: entry.name, level: entry.jlptLevel ?? '' }))
  }, [letters])

  const levels = useMemo(
    () =>
      [...new Set(letterCities.map(({ level }) => level).filter(Boolean))].sort(
        (a, b) => Number(b.slice(1)) - Number(a.slice(1)),
      ),
    [letterCities],
  )

  if (letters.length === 0) return null

  const unlockedIds = new Set(unlocked.map((letter) => letter.id))
  const openable = (letter: LetterScript) => admin || unlockedIds.has(letter.id)
  const opened = (letter: LetterScript) =>
    letterProgress(progress, letter.id)?.openedAt !== undefined

  // Kartu Profil menampilkan amplop belum dibaca lebih dulu lalu yang terbaru, maksimal 6 agar tidak menumpuk.
  const preview = [
    ...[...unlocked].reverse().filter((letter) => !opened(letter)),
    ...[...unlocked].reverse().filter((letter) => opened(letter)),
  ].slice(0, ENVELOPE_PREVIEW)

  const latestUnlockedCity = unlocked.length > 0 ? letterCityOf(unlocked.at(-1)!) : null
  const defaultCity =
    (user?.settings.city && letterCities.some((entry) => entry.value === user.settings.city)
      ? user.settings.city
      : latestUnlockedCity && letterCities.some((entry) => entry.value === latestUnlockedCity)
        ? latestUnlockedCity
        : letterCities[0]?.value) ?? FIRST_CITY
  const activeCity =
    selectedCity && letterCities.some((entry) => entry.value === selectedCity)
      ? selectedCity
      : defaultCity
  const activeLevel = cityMeta(activeCity)?.jlptLevel ?? ''
  const levelCities = activeLevel
    ? letterCities.filter((entry) => entry.level === activeLevel)
    : letterCities
  const visibleLetters =
    letterCities.length > 1
      ? letters.filter((letter) => letterCityOf(letter) === activeCity)
      : letters

  const read = (letter: LetterScript) => {
    setOpen(false)
    navigate(`/surat/${letter.id}`, { state: { from: 'profil' } })
  }

  return (
    <>
      <section className={page.card} aria-labelledby="surat">
        <div className={page.cardHead}>
          <h2 id="surat" className={page.cardTitle}>
            {t.letters.profileTitle}
          </h2>
          <span className={page.small}>{t.letters.count(unlocked.length)}</span>
        </div>
        {preview.length > 0 && (
          <ul className={styles.envelopes}>
            {preview.map((letter) => (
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
        <div className={styles.sheet}>
          {letterCities.length > 1 && (
            <div className={pickerStyles.wrap}>
              {levels.length > 1 && activeLevel && (
                <Segmented
                  label={t.city.levelPickerTitle}
                  value={activeLevel}
                  options={levels.map((label) => ({ value: label, label }))}
                  onChange={(nextLevel) => {
                    const next = letterCities.find((entry) => entry.level === nextLevel)?.value
                    if (next) setSelectedCity(next)
                  }}
                />
              )}
              {levelCities.length > 1 && (
                <CitySignPicker
                  label={t.city.pickerTitle}
                  value={activeCity}
                  options={levelCities.map(({ value, label }) => ({
                    value,
                    label,
                    kanji: cityMeta(value)?.kanji ?? label,
                  }))}
                  onChange={setSelectedCity}
                />
              )}
            </div>
          )}
          <ul className={styles.badgeList}>
            {visibleLetters.map((letter) => {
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
        </div>
      </BottomSheet>
    </>
  )
}

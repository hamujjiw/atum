import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { Segmented } from '@/components/app/Segmented'
import { Button, Icon } from '@/components/ui'
import { citiesOf } from '@/domain/city'
import { useAdmin, useHomeLearningOpen } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { course } from '@/services/local/contentService'
import { t } from '@/strings'
import styles from './ExamHub.module.css'
import { practiceList } from './phaseTarget'

const courseCities = citiesOf(course)
const levelOfCity = (id: string) => courseCities.find((entry) => entry.id === id)?.jlptLevel ?? ''

/** Isi segmen Ujian di tab Ulangan (Rancangan Ujian bagian 6). */
export function ExamHub() {
  const navigate = useNavigate()
  const { progress } = useAppState()
  const admin = useAdmin()
  // Belajar di rumah dikunci dulu, kecuali untuk admin dan mode demo (RequireHomeLearning).
  const homeOpen = useHomeLearningOpen()
  const practice = practiceList(progress, admin)
  const practiceOpen = practice.filter((entry) => entry.open)
  const practiceCities = useMemo(
    () => [
      ...practiceOpen
        .reduce((groups, entry) => {
          groups.set(entry.target.city, [...(groups.get(entry.target.city) ?? []), entry])
          return groups
        }, new Map<string, typeof practiceOpen>())
        .entries(),
    ],
    [practiceOpen],
  )
  const practiceLevels = useMemo(
    () =>
      [...new Set(practiceCities.map(([city]) => levelOfCity(city)).filter(Boolean))].sort(
        (a, b) => Number(b.slice(1)) - Number(a.slice(1)),
      ),
    [practiceCities],
  )
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null)
  const activeLevel =
    selectedLevel && practiceLevels.includes(selectedLevel)
      ? selectedLevel
      : (practiceLevels.at(-1) ?? '')
  const visiblePracticeCities =
    practiceLevels.length > 1 && activeLevel
      ? practiceCities.filter(([city]) => levelOfCity(city) === activeLevel)
      : practiceCities

  return (
    <div className={styles.hub}>
      <section className={styles.card} aria-labelledby="home-title">
        <div className={styles.row}>
          <Icon name="book" size={26} className={styles.icon} />
          <div className={styles.grow}>
            <h2 id="home-title" className={styles.cardTitle}>
              {t.homeCheck.cardTitle}
            </h2>
            {!homeOpen && <p className={styles.meta}>{t.homeCheck.book}</p>}
          </div>
        </div>
        {homeOpen ? (
          <Button variant="secondary" block onClick={() => navigate('/ujian/rumah')}>
            {t.homeCheck.cardStart}
          </Button>
        ) : (
          <Button
            variant="secondary"
            block
            onClick={() => navigate('/buku-paw', { state: { fromHome: true } })}
          >
            {t.homeCheck.cardBook}
          </Button>
        )}
      </section>

      <section className={styles.card} aria-labelledby="jlpt-title">
        <div className={styles.row}>
          <Icon name="trophy" size={26} className={styles.icon} />
          <div className={styles.grow}>
            <h2 id="jlpt-title" className={styles.cardTitle}>
              {t.exam.jlptTitle}
            </h2>
            <p className={styles.meta}>{t.exam.jlptMeta}</p>
          </div>
        </div>
        <Button block onClick={() => navigate('/ujian/jlpt')}>
          {t.exam.jlptOpen}
        </Button>
      </section>
      <section className={styles.card} aria-labelledby="practice-title">
        <div className={styles.row}>
          <Icon name="review" size={26} className={styles.icon} />
          <div className={styles.grow}>
            <h2 id="practice-title" className={styles.cardTitle}>
              {t.exam.practiceTitle}
            </h2>
          </div>
        </div>
        {practiceLevels.length > 1 && activeLevel && (
          <Segmented
            label={t.city.levelPickerTitle}
            value={activeLevel}
            options={practiceLevels.map((label) => ({ value: label, label }))}
            onChange={setSelectedLevel}
          />
        )}
        {visiblePracticeCities.map(([city, entries], index) => (
          <details
            key={city}
            className={styles.cityGroup}
            open={index === visiblePracticeCities.length - 1}
          >
            <summary className={styles.citySummary}>
              <span>{t.exam.practiceCity(entries[0]!.target.cityName, entries.length)}</span>
              <Icon name="chevronRight" size={18} className={styles.summaryIcon} />
            </summary>
            <ul className={styles.practice}>
              {entries.map(({ stageId, target }) => (
                <li key={stageId}>
                  <button
                    type="button"
                    className={styles.practiceRow}
                    onClick={() => navigate(`/ujian/latihan/${stageId}`)}
                  >
                    <span>{target.title}</span>
                    <Icon name="chevronRight" size={18} />
                  </button>
                </li>
              ))}
            </ul>
          </details>
        ))}
        <p className={styles.meta}>
          {practiceOpen.length === 0
            ? t.exam.practiceNone
            : t.exam.practiceLocked(practice.length - practiceOpen.length)}
        </p>
      </section>
    </div>
  )
}

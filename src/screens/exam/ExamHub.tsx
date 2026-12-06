import { useNavigate } from 'react-router'
import { FeedSoon } from '@/components/app/FeedSoon'
import { Button, Icon } from '@/components/ui'
import { useHomeLearningOpen } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { t } from '@/strings'
import styles from './ExamHub.module.css'
import { practiceList } from './phaseTarget'

/** Isi segmen Ujian di tab Ulangan (Rancangan Ujian bagian 6). */
export function ExamHub() {
  const navigate = useNavigate()
  const { progress } = useAppState()
  // Belajar di rumah dikunci dulu, kecuali untuk admin dan mode demo (RequireHomeLearning).
  const homeOpen = useHomeLearningOpen()
  const practice = practiceList(progress)
  const practiceOpen = practice.filter((entry) => entry.open)
  const practiceCities = [
    ...practiceOpen
      .reduce((groups, entry) => {
        groups.set(entry.target.city, [...(groups.get(entry.target.city) ?? []), entry])
        return groups
      }, new Map<string, typeof practiceOpen>())
      .entries(),
  ]

  return (
    <div className={styles.hub}>
      <section className={styles.card} aria-labelledby="home-title">
        <div className={styles.row}>
          {homeOpen ? (
            <Icon name="book" size={26} className={styles.icon} />
          ) : (
            <span className={styles.lock} aria-hidden="true">
              <Icon name="lock" size={20} />
            </span>
          )}
          <div className={styles.grow}>
            <h2 id="home-title" className={styles.cardTitle}>
              {t.homeCheck.cardTitle}
            </h2>
            {!homeOpen && <p className={styles.meta}>{t.homeCheck.cardSoon}</p>}
          </div>
        </div>
        {homeOpen ? (
          <Button variant="secondary" block onClick={() => navigate('/ujian/rumah')}>
            {t.homeCheck.cardStart}
          </Button>
        ) : (
          <FeedSoon />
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
        {practiceCities.map(([city, entries], index) => (
          <details
            key={city}
            className={styles.cityGroup}
            open={index === practiceCities.length - 1}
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

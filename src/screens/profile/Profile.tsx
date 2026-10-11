import { useState } from 'react'
import { useNavigate } from 'react-router'
import { BarChart } from '@/components/app/BarChart'
import page from '@/components/app/Page.module.css'
import { SignOutModal } from '@/components/app/SignOutModal'
import { XpIcon } from '@/components/app/StatsBar'
import { Button, Cat, Icon, Paw, ProgressBar } from '@/components/ui'
import { CAT_STAGES, STAGE_LEVEL } from '@/domain/catGrowth'
import { ownedCostumes } from '@/domain/costume'
import { dayTime, lastDays, weekday } from '@/domain/dates'
import { calendarDays, journeyOf, learningCounts } from '@/domain/journey'
import { kanaOrder } from '@/domain/kanaSession'
import { BADGE_IDS } from '@/domain/progressModel'
import { useAppState } from '@/hooks/useAppState'
import { useMascot } from '@/hooks/useMascot'
import { useStats } from '@/hooks/useStats'
import { cx } from '@/lib/cx'
import { course, itemsById, kanaTable } from '@/services/local/contentService'
import { formatMonth, formatNumber, t } from '@/strings/id'
import styles from './Profile.module.css'
import { ProfileHero } from './ProfileHero'

const LINEUP_SIZE = [34, 42, 48, 54, 60]
const KANA_TOTAL = kanaOrder(kanaTable, 'hira').length + kanaOrder(kanaTable, 'kata').length

export function Profile() {
  const navigate = useNavigate()
  const [signOutOpen, setSignOutOpen] = useState(false)
  const { auth, user, progress, srs } = useAppState()
  const stats = useStats()
  const mascot = useMascot()
  const { cat } = stats
  const guest = auth.status !== 'linked'
  const stageIndex = CAT_STAGES.indexOf(cat.stage)
  const stageName = t.cat.stageLong[cat.stage]
  const age = t.cat.age(cat.ageMonths)

  const days = lastDays(stats.today, 7)
  const bars = days.map((day) => {
    const xp = user?.history[day]?.xp ?? 0
    const name = day === stats.today ? t.streak.today : (t.streak.week[weekday(day)] ?? '')
    return {
      key: day,
      label: t.streak.week[weekday(day)] ?? '',
      value: xp,
      description: t.profile.chartLabel(name, xp),
      emphasis: day === stats.today,
    }
  })
  const weekXp = bars.reduce((sum, bar) => sum + bar.value, 0)
  const goal = user?.onboarding?.dailyGoal ?? 2
  const goalName = t.onboarding.goals[goal].name
  const reason = user?.onboarding?.reason
  const journey = journeyOf(course, progress, goal, stats.today)
  const counts = learningCounts(srs.items, itemsById)
  const calendar = calendarDays(stats.today)
  const active = (day: string) =>
    (user?.history[day]?.lessons ?? 0) + (user?.history[day]?.reviews ?? 0) > 0
  const activeDays = calendar.filter(active).length
  const earned = BADGE_IDS.filter((id) => user?.badges[id] !== undefined)

  return (
    <main className={styles.profile}>
      <ProfileHero
        stage={cat.stage}
        catLabel={t.home.catLabel(t.mascots[mascot].name, stageName, age)}
        name={guest ? null : (user?.displayName ?? null)}
        now={stats.now}
        goalDone={stats.goalDone >= stats.goal}
        srs={srs.items}
      />

      <div className={styles.identity}>
        <h1 className={page.title}>
          {guest ? t.profile.guest : (user?.displayName ?? t.profile.guest)}
        </h1>
        <span className={page.small}>
          {guest || !user?.provider
            ? t.profile.guestNote
            : t.profile.joined(formatMonth(user.createdAt), t.profile.provider[user.provider])}
        </span>
        <div className={styles.chips}>
          {reason && (
            <span className={styles.chip}>
              <Icon name="star" size={14} strokeWidth={2.6} />
              {t.focus.chip(t.focus.reasons[reason])}
            </span>
          )}
          <span className={styles.chip}>{t.profile.goalChip(goalName)}</span>
        </div>
      </div>

      <div className={styles.body}>
        {guest && (
          <section className={styles.guest}>
            <p className={page.small}>{t.profile.guestBody}</p>
            <Button block onClick={() => navigate('/masuk?mode=daftar&dari=%2Fprofil')}>
              {t.profile.createAccount}
            </Button>
          </section>
        )}

        <section className={page.card} aria-labelledby="perjalanan">
          <div className={page.between}>
            <h2 id="perjalanan" className={styles.cardTitle}>
              {t.profile.journeyTitle}
            </h2>
            <span className={styles.stageChip}>
              {t.profile.journeyStage(journey.stageId, journey.stageCount)}
            </span>
          </div>
          <ProgressBar
            value={journey.unitsDone / Math.max(1, journey.unitsTotal)}
            label={t.profile.journeyUnits(journey.unitsDone, journey.unitsTotal)}
          />
          <ul className={styles.facts}>
            <li>{t.profile.journeyUnits(journey.unitsDone, journey.unitsTotal)}</li>
            <li>{t.profile.journeyWords(counts.words)}</li>
            <li>{t.profile.journeyKana(counts.kana, KANA_TOTAL)}</li>
            {counts.kanji > 0 && <li>{t.profile.journeyKanji(counts.kanji)}</li>}
          </ul>
          <p className={page.small}>
            {journey.finishDay
              ? t.profile.journeyFinish(goalName, formatMonth(dayTime(journey.finishDay)))
              : t.profile.journeyDone}
          </p>
          <Button variant="ghost" onClick={() => navigate('/pengaturan')}>
            {t.profile.journeyChange}
          </Button>
        </section>

        <section className={page.card}>
          <div className={page.between}>
            <h2 className={styles.cardTitle}>
              {t.profile.catTitle(t.mascots[mascot].name, stageName, age)}
            </h2>
            <span className={styles.stageChip}>{t.cat.level(cat.level)}</span>
          </div>
          <ol className={styles.lineup} aria-label={t.profile.catLineup}>
            {CAT_STAGES.map((stage, index) => (
              <li
                key={stage}
                className={cx(
                  styles.lineupItem,
                  index > stageIndex && styles.future,
                  index === stageIndex && styles.now,
                )}
              >
                <Cat stage={stage} size={LINEUP_SIZE[index]} animated={false} label="" />
                <span>{t.cat.stage[stage]}</span>
                <span className={styles.lineupLevel}>{t.cat.level(STAGE_LEVEL[stage])}</span>
              </li>
            ))}
          </ol>
          <div className={styles.growth}>
            <ProgressBar
              value={cat.progressToLevel}
              tone="primary"
              label={t.cat.levelLabel(cat.level)}
            />
            <span className={page.small}>
              {t.cat.toNextLevel(formatNumber(cat.xpToLevel), cat.level + 1)}
              {cat.next
                ? ` · ${t.cat.stageAt(t.cat.stageLong[cat.next], STAGE_LEVEL[cat.next])}`
                : ` ${t.cat.maxStage}`}
            </span>
          </div>
          <button type="button" className={styles.wardrobe} onClick={() => navigate('/lemari')}>
            <span className={styles.wardrobeIcon}>
              <Icon name="hanger" size={22} />
            </span>
            <span className={page.grow}>
              <span>{t.wardrobe.entry}</span>
              <span className={page.small}>
                {t.wardrobe.entryBody(ownedCostumes(course, progress, user?.createdAt ?? 0).length)}
              </span>
            </span>
            <Icon name="chevronRight" size={20} />
          </button>
        </section>

        <div className={styles.stats}>
          <div className={styles.stat}>
            <Paw size={30} className={stats.streak > 0 ? styles.streakOn : styles.streakOff} />
            <span className={page.grow}>
              <span className={styles.statValue}>{stats.streak}</span>
              <span className={page.micro}>
                {t.profile.stats.streak} · {t.profile.stats.streakBest(stats.streakLongest)}
              </span>
            </span>
          </div>
          <div className={styles.stat}>
            <XpIcon />
            <span className={page.grow}>
              <span className={styles.statValue}>{formatNumber(stats.xp)}</span>
              <span className={page.micro}>{t.profile.stats.xp}</span>
            </span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statIcon}>
              <Icon name="book" size={20} />
            </span>
            <span className={page.grow}>
              <span className={styles.statValue}>{formatNumber(stats.lessonsCompleted)}</span>
              <span className={page.micro}>{t.profile.stats.lessons}</span>
            </span>
          </div>
          <div className={styles.stat}>
            <span className={cx(styles.statIcon, styles.statDone)}>
              <Icon name="crown" size={20} />
            </span>
            <span className={page.grow}>
              <span className={styles.statValue}>{formatNumber(stats.mastered)}</span>
              <span className={page.micro}>{t.profile.stats.mastered}</span>
            </span>
          </div>
          <div className={styles.stat}>
            <span className={cx(styles.statIcon, styles.statInfo)}>
              <Icon name="cards" size={20} />
            </span>
            <span className={page.grow}>
              <span className={styles.statValue}>{formatNumber(counts.words)}</span>
              <span className={page.micro}>{t.profile.stats.words}</span>
            </span>
          </div>
          <div className={styles.stat}>
            <span className={cx(styles.statIcon, styles.statAccent)}>
              <Icon name="check" size={20} strokeWidth={2.6} />
            </span>
            <span className={page.grow}>
              <span className={styles.statValue}>
                {counts.accuracy === null ? '–' : `${Math.round(counts.accuracy * 100)}%`}
              </span>
              <span className={page.micro}>{t.profile.stats.accuracy}</span>
            </span>
          </div>
        </div>

        <section className={page.card} aria-labelledby="kalender">
          <div className={page.between}>
            <h2 id="kalender" className={styles.cardTitle}>
              {t.profile.calendarTitle}
            </h2>
            <span className={page.small}>{t.profile.calendarCount(activeDays)}</span>
          </div>
          <div className={styles.calendar} role="list" aria-label={t.profile.calendarLabel}>
            {t.profile.calendarWeek.map((name) => (
              <span key={name} className={styles.calendarHead} aria-hidden="true">
                {name}
              </span>
            ))}
            {calendar.map((day) => {
              const on = active(day)
              const future = day > stats.today
              return (
                <span
                  key={day}
                  role="listitem"
                  aria-label={t.profile.calendarDay(day, on)}
                  className={cx(
                    styles.calendarDay,
                    on && styles.calendarOn,
                    day === stats.today && styles.calendarToday,
                    future && styles.calendarFuture,
                  )}
                >
                  {on ? <Paw size={16} /> : Number(day.slice(8))}
                </span>
              )
            })}
          </div>
        </section>

        <section className={page.card}>
          <div className={page.between}>
            <h2 className={styles.cardTitle}>{t.profile.chartTitle}</h2>
            <span className={page.small}>{t.profile.chartTotal(weekXp)}</span>
          </div>
          <BarChart bars={bars} caption={t.profile.chartTitle} height={112} />
        </section>

        <section className={styles.badges}>
          <div className={page.between}>
            <h2 className={styles.cardTitle}>{t.profile.badgesTitle}</h2>
            <span className={page.small}>
              {t.profile.badgesCount(earned.length, BADGE_IDS.length)}
            </span>
          </div>
          <ul className={styles.badgeGrid}>
            {BADGE_IDS.map((id) => {
              const got = earned.includes(id)
              return (
                <li
                  key={id}
                  className={cx(styles.badge, !got && styles.badgeLocked)}
                  aria-label={`${t.badges[id].name}, ${got ? t.badges[id].requirement : t.profile.badgeLocked}`}
                >
                  <span className={styles.badgeIcon} aria-hidden="true">
                    {got ? (
                      <Icon name="star" size={20} strokeWidth={2.4} />
                    ) : (
                      <Icon name="lock" size={18} />
                    )}
                  </span>
                  <span className={page.grow} aria-hidden="true">
                    <span className={styles.badgeName}>{t.badges[id].name}</span>
                    <span className={page.micro}>{t.badges[id].requirement}</span>
                  </span>
                </li>
              )
            })}
          </ul>
        </section>

        <div className={cx(page.list, styles.menu)}>
          <button
            type="button"
            className={cx(page.row, page.rowButton)}
            onClick={() => navigate('/pengaturan')}
          >
            <Icon name="settings" size={22} className={styles.menuIcon} />
            <span className={page.grow}>{t.profile.settings}</span>
            <Icon name="chevronRight" size={20} className={styles.menuIcon} />
          </button>
          <button
            type="button"
            className={cx(page.row, page.rowButton, styles.signOut)}
            onClick={() => setSignOutOpen(true)}
          >
            <Icon name="logOut" size={22} />
            <span className={page.grow}>{t.settings.signOut}</span>
          </button>
        </div>
      </div>
      <SignOutModal open={signOutOpen} onClose={() => setSignOutOpen(false)} />
    </main>
  )
}

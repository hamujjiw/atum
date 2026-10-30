import { useState } from 'react'
import { useNavigate } from 'react-router'
import { BarChart } from '@/components/app/BarChart'
import { CatLooks } from '@/components/app/CatLooks'
import page from '@/components/app/Page.module.css'
import { SignOutModal } from '@/components/app/SignOutModal'
import { XpIcon } from '@/components/app/StatsBar'
import { Segmented } from '@/components/app/Segmented'
import { BottomSheet, Button, Cat, Icon, Paw, ProgressBar } from '@/components/ui'
import type { CatLook } from '@/domain/catLook'
import { dayTime, lastDays, weekday } from '@/domain/dates'
import { citiesOf, ROUTE_KANA } from '@/domain/city'
import { calendarDays, journeyOf, learningCounts } from '@/domain/journey'
import { BADGE_IDS, type BadgeId } from '@/domain/progressModel'
import { useAppState } from '@/hooks/useAppState'
import { useCatLook, useCatName, useMascot } from '@/hooks/useMascot'
import { useStats } from '@/hooks/useStats'
import { cx } from '@/lib/cx'
import { progressService } from '@/services'
import { course, itemsById } from '@/services/local/contentService'
import { formatMonth, formatNumber, t } from '@/strings'
import styles from './Profile.module.css'
import { ProfileHero } from './ProfileHero'

/** Lencana yang tampil di kartu; sisanya di lembar "Lihat semua lencana". */
const BADGE_PREVIEW = 3

function CalendarGrid({
  days,
  today,
  active,
}: {
  days: string[]
  today: string
  active: (day: string) => boolean
}) {
  return (
    <div className={styles.calendar} role="list" aria-label={t.profile.calendarLabel}>
      {t.profile.calendarWeek.map((name) => (
        <span key={name} className={styles.calendarHead} aria-hidden="true">
          {name}
        </span>
      ))}
      {days.map((day) => {
        const on = active(day)
        return (
          <span
            key={day}
            role="listitem"
            aria-label={t.profile.calendarDay(day, on)}
            className={cx(
              styles.calendarDay,
              on && styles.calendarOn,
              day === today && styles.calendarToday,
              day > today && styles.calendarFuture,
            )}
          >
            {on ? <Paw size={16} /> : Number(day.slice(8))}
          </span>
        )
      })}
    </div>
  )
}

function BadgeChip({ id, got }: { id: BadgeId; got: boolean }) {
  return (
    <li
      className={cx(styles.badge, !got && styles.badgeLocked)}
      aria-label={`${t.badges[id].name}, ${got ? t.badges[id].requirement : t.profile.badgeLocked}`}
    >
      <span className={styles.badgeIcon} aria-hidden="true">
        {got ? <Icon name="star" size={14} strokeWidth={2.6} /> : <Icon name="lock" size={13} />}
      </span>
      <span className={styles.badgeName} aria-hidden="true">
        {t.badges[id].name}
      </span>
    </li>
  )
}

export function Profile() {
  const navigate = useNavigate()
  const [signOutOpen, setSignOutOpen] = useState(false)
  const [activity, setActivity] = useState<'calendar' | 'xp'>('calendar')
  const [sheet, setSheet] = useState<'activity' | 'badges' | 'look' | null>(null)
  const { auth, user, progress, srs } = useAppState()
  const stats = useStats()
  const mascot = useMascot()
  const catName = useCatName()
  const savedLook = useCatLook()
  const [draftLook, setDraftLook] = useState<CatLook>(savedLook)
  const [draftName, setDraftName] = useState('')
  const [draftMascot, setDraftMascot] = useState(mascot)
  const { cat } = stats
  const guest = auth.status !== 'linked'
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
  const visited = user?.settings.arrivals ?? []
  const counts = learningCounts(srs.items, itemsById)
  const calendar = calendarDays(stats.today)
  const active = (day: string) =>
    (user?.history[day]?.lessons ?? 0) + (user?.history[day]?.reviews ?? 0) > 0
  const activeDays = calendar.filter(active).length
  const earned = BADGE_IDS.filter((id) => user?.badges[id] !== undefined)
  const badges = [...earned, ...BADGE_IDS.filter((id) => !earned.includes(id))]
  const week = calendar.slice(-7)

  return (
    <main className={styles.profile}>
      <ProfileHero
        stage={cat.stage}
        catLabel={t.home.catLabel(catName, stageName, age)}
        name={guest ? null : (user?.displayName ?? null)}
        now={stats.now}
        goalDone={stats.goalDone >= stats.goal}
        srs={srs.items}
      />

      <div className={styles.identity}>
        <h1 className={page.title}>
          {guest ? t.profile.guest : (user?.displayName ?? t.profile.guest)}
        </h1>
        {guest && <span className={page.small}>{t.profile.guestNote}</span>}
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

        <div className={styles.stats}>
          <div className={styles.stat}>
            <Paw size={26} className={stats.streak > 0 ? styles.streakOn : styles.streakOff} />
            <span className={styles.statValue}>{stats.streak}</span>
            <span className={page.micro}>{t.profile.stats.streak}</span>
          </div>
          <div className={styles.stat}>
            <XpIcon />
            <span className={styles.statValue}>{formatNumber(stats.xp)}</span>
            <span className={page.micro}>{t.profile.stats.xp}</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statIcon}>
              <Icon name="cards" size={18} />
            </span>
            <span className={styles.statValue}>{formatNumber(counts.words)}</span>
            <span className={page.micro}>{t.profile.stats.words}</span>
          </div>
        </div>

        <section className={page.card} aria-labelledby="perjalanan">
          <div className={page.between}>
            <h2 id="perjalanan" className={styles.cardTitle}>
              {t.profile.journeyTitle}
            </h2>
            <span className={styles.stageChip}>
              {t.profile.journeyStage(journey.city, journey.stageNumber, journey.stageCount)}
            </span>
          </div>
          <ProgressBar
            value={journey.unitsDone / Math.max(1, journey.unitsTotal)}
            label={t.profile.journeyUnits(journey.unitsDone, journey.unitsTotal)}
          />
          <p className={page.small}>
            {[
              t.profile.journeyUnits(journey.unitsDone, journey.unitsTotal),
              t.profile.journeyKana(counts.kana),
              ...(counts.kanji > 0 ? [t.profile.journeyKanji(counts.kanji)] : []),
            ].join(' · ')}
            {'. '}
            {journey.finishDay
              ? t.profile.journeyFinish(formatMonth(dayTime(journey.finishDay)))
              : t.profile.journeyDone}
          </p>
        </section>

        <section className={page.card} aria-labelledby="cap-stasiun">
          <div className={page.between}>
            <h2 id="cap-stasiun" className={styles.cardTitle}>
              {t.city.stampsTitle}
            </h2>
            <span className={styles.stageChip}>
              {t.city.stampsCount(visited.length, ROUTE_KANA.length)}
            </span>
          </div>
          <ul className={styles.stamps}>
            {ROUTE_KANA.map((kana) => {
              const city = citiesOf(course).find((entry) => entry.kana === kana)
              const done = city !== undefined && visited.includes(city.id)
              const name = city?.name ?? kana
              return (
                <li
                  key={kana}
                  className={cx(styles.stamp, done && styles.stampDone)}
                  aria-label={done ? t.city.stampDone(name) : t.city.stampEmpty(name)}
                >
                  <span lang="ja" aria-hidden="true">
                    {done && city ? city.kanji : kana}
                  </span>
                </li>
              )
            })}
          </ul>
        </section>

        <section className={page.card}>
          <div className={styles.catRow}>
            <Cat stage={cat.stage} size={64} animated={false} label="" />
            <div className={styles.catText}>
              <div className={page.between}>
                <h2 className={styles.cardTitle}>{catName}</h2>
                <span className={styles.stageChip}>{t.cat.level(cat.level)}</span>
              </div>
              <ProgressBar
                value={cat.progressToLevel}
                tone="primary"
                label={t.cat.levelLabel(cat.level)}
              />
              <span className={page.micro}>
                {t.cat.toNextLevel(formatNumber(cat.xpToLevel), cat.level + 1)}
              </span>
            </div>
          </div>
          <button
            type="button"
            className={styles.wardrobe}
            onClick={() => {
              setDraftLook(savedLook)
              setDraftName(user?.settings.catName ?? '')
              setDraftMascot(mascot)
              setSheet('look')
            }}
          >
            <span className={styles.wardrobeIcon}>
              <Icon name="star" size={22} />
            </span>
            <span className={page.grow}>{t.look.edit}</span>
            <Icon name="chevronRight" size={20} />
          </button>
          <button type="button" className={styles.wardrobe} onClick={() => navigate('/lemari')}>
            <span className={styles.wardrobeIcon}>
              <Icon name="hanger" size={22} />
            </span>
            <span className={page.grow}>{t.wardrobe.entry}</span>
            <Icon name="chevronRight" size={20} />
          </button>
        </section>

        <section className={page.card} aria-labelledby="aktivitas">
          <div className={page.between}>
            <h2 id="aktivitas" className={styles.cardTitle}>
              {t.profile.activityTitle}
            </h2>
            <span className={page.small}>{t.profile.weekCount(week.filter(active).length)}</span>
          </div>
          <CalendarGrid days={week} today={stats.today} active={active} />
          <Button variant="ghost" onClick={() => setSheet('activity')}>
            {t.profile.seeMonth}
          </Button>
        </section>

        <section className={page.card} aria-labelledby="lencana">
          <div className={page.between}>
            <h2 id="lencana" className={styles.cardTitle}>
              {t.profile.badgesTitle}
            </h2>
            <span className={page.small}>
              {t.profile.badgesCount(earned.length, BADGE_IDS.length)}
            </span>
          </div>
          <ul className={styles.badgeGrid}>
            {badges.slice(0, BADGE_PREVIEW).map((id) => (
              <BadgeChip key={id} id={id} got={earned.includes(id)} />
            ))}
          </ul>
          <Button variant="ghost" onClick={() => setSheet('badges')}>
            {t.profile.seeBadges}
          </Button>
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
      <BottomSheet
        open={sheet === 'activity'}
        onClose={() => setSheet(null)}
        title={t.profile.monthTitle}
      >
        <div className={styles.sheet}>
          <Segmented<'calendar' | 'xp'>
            label={t.profile.monthTitle}
            value={activity}
            options={[
              { value: 'calendar', label: t.profile.calendarTitle },
              { value: 'xp', label: t.profile.chartTitle },
            ]}
            onChange={setActivity}
          />
          <span className={page.small}>
            {activity === 'calendar'
              ? t.profile.calendarCount(activeDays)
              : t.profile.chartTotal(weekXp)}
          </span>
          {activity === 'calendar' ? (
            <CalendarGrid days={calendar} today={stats.today} active={active} />
          ) : (
            <BarChart bars={bars} caption={t.profile.chartTitle} height={140} />
          )}
        </div>
      </BottomSheet>
      <BottomSheet open={sheet === 'look'} onClose={() => setSheet(null)} title={t.look.title}>
        <div className={styles.sheet}>
          <CatLooks
            mascot={draftMascot}
            stage={cat.stage}
            look={draftLook}
            name={draftName}
            onLook={setDraftLook}
            onName={setDraftName}
            onMascot={setDraftMascot}
          />
          <Button
            block
            onClick={async () => {
              await progressService.setMascot(draftMascot)
              await progressService.setCatLook(draftLook, draftName)
              setSheet(null)
            }}
          >
            {t.look.save}
          </Button>
        </div>
      </BottomSheet>
      <BottomSheet
        open={sheet === 'badges'}
        onClose={() => setSheet(null)}
        title={`${t.profile.badgesTitle} · ${t.profile.badgesCount(earned.length, BADGE_IDS.length)}`}
      >
        <ul className={styles.badgeList}>
          {badges.map((id) => {
            const got = earned.includes(id)
            return (
              <li key={id} className={cx(styles.badgeRow, !got && styles.badgeLocked)}>
                <span className={styles.badgeIcon} aria-hidden="true">
                  {got ? (
                    <Icon name="star" size={14} strokeWidth={2.6} />
                  ) : (
                    <Icon name="lock" size={13} />
                  )}
                </span>
                <span className={page.grow}>
                  <span className={styles.badgeName}>{t.badges[id].name}</span>
                  <span className={page.micro}>
                    {t.badges[id].requirement}
                    {!got && ` · ${t.profile.badgeLocked}`}
                  </span>
                </span>
              </li>
            )
          })}
        </ul>
      </BottomSheet>
      <SignOutModal open={signOutOpen} onClose={() => setSignOutOpen(false)} />
    </main>
  )
}

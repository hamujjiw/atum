import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { BarChart } from '@/components/app/BarChart'
import { CatLooks } from '@/components/app/CatLooks'
import { KobanAmount } from '@/components/app/KobanIcon'
import page from '@/components/app/Page.module.css'
import { RewardFly, type Reward } from '@/components/app/RewardFly'
import { SignOutModal } from '@/components/app/SignOutModal'
import { SOCIAL_ICONS } from '@/components/app/socialIcons'
import { XpIcon } from '@/components/app/StatsBar'
import { Segmented } from '@/components/app/Segmented'
import { ShareProgressSheet } from '@/components/app/ShareProgressSheet'
import { BottomSheet, Button, Cat, Icon, Paw, ProgressBar } from '@/components/ui'
import { KanjiRuby } from '@/components/ui/KanjiRuby'
import { FeedCat } from '@/screens/feed/FeedAtum'
import feed from '@/screens/feed/FeedAtum.module.css'
import { activePlan } from '@/domain/access'
import type { CatLook } from '@/domain/catLook'
import { lastDays, weekday } from '@/domain/dates'
import { SOCIAL_HANDLE, SOCIAL_LINKS, type SocialKey } from '@/domain/feedback'
import { citiesOf, HIDDEN_CITIES, isUpcomingLevel, ROUTE_KANA } from '@/domain/city'
import {
  calendarDays,
  cityLevelProgressOf,
  learnedSrsOf,
  learningCounts,
  levelReadinessOf,
} from '@/domain/journey'
import { simulationReleased } from '@/domain/examMode'
import { levelExamOf } from '@/domain/levelExam'
import { paw01, pawEvidence } from '@/domain/paw01'
import { paw02 } from '@/domain/paw02'
import { pawCourse } from '@/domain/pawCourse'
import { pawCityOf } from '@/domain/pawMap'
import { BADGE_IDS, type BadgeId } from '@/domain/progressModel'
import { useAdmin, useLearnedView } from '@/hooks/useAdmin'
import { useCity } from '@/hooks/useCity'
import { useCourseView } from '@/hooks/useCourseView'
import { useKoban } from '@/hooks/useCloset'
import { useCatLook, useCatName, useMascot } from '@/hooks/useMascot'
import { useRewardHold } from '@/hooks/useRewardHold'
import { useStats } from '@/hooks/useStats'
import { prefetchSupportMilestone } from '@/hooks/useSupportMilestone'
import { useAccess } from '@/hooks/useAccess'
import { cx } from '@/lib/cx'
import { reducedMotion } from '@/lib/motion'
import { progressService } from '@/services'
import { course, itemsById } from '@/services/local/contentService'
import { pawWordCount } from '@/domain/pawWords'
import { InstallSheet } from '@/components/app/InstallSheet'
import { useInstallPrompt } from '@/hooks/useInstallPrompt'
import { useOpenCities } from '@/hooks/useOpenCities'
import { formatNumber, t } from '@/strings'
import styles from './Profile.module.css'
import { LettersCard } from './LettersCard'
import { ProfileHero } from './ProfileHero'
import { StreakSheet } from '../home/StreakSheet'

/** Lencana yang tampil di kartu; sisanya di lembar "Lihat semua lencana". */
const BADGE_PREVIEW = 3
/** Lencana yang diraih dalam 24 jam terakhir tampil dengan kilau halus. */
const FRESH_BADGE_MS = 24 * 60 * 60 * 1000

function CalendarGrid({
  days,
  today,
  active,
  restDays = [],
}: {
  days: string[]
  today: string
  active: (day: string) => boolean
  restDays?: readonly string[]
}) {
  const restSet = new Set(restDays)
  return (
    <div className={styles.calendar} role="list" aria-label={t.profile.calendarLabel}>
      {t.profile.calendarWeek.map((name) => (
        <span key={name} className={styles.calendarHead} aria-hidden="true">
          {name}
        </span>
      ))}
      {days.map((day) => {
        const on = active(day)
        const rested = !on && restSet.has(day)
        return (
          <span
            key={day}
            role="listitem"
            aria-label={t.profile.calendarDay(day, on, rested)}
            className={cx(
              styles.calendarDay,
              on && styles.calendarOn,
              rested && styles.calendarRest,
              day === today && styles.calendarToday,
              day > today && styles.calendarFuture,
            )}
          >
            {on ? (
              <Paw size={15} />
            ) : rested ? (
              <Cat face mood="sleep" size={20} animated={false} label="" />
            ) : (
              Number(day.slice(8))
            )}
          </span>
        )
      })}
    </div>
  )
}

function BadgeChip({ id, got, fresh }: { id: BadgeId; got: boolean; fresh: boolean }) {
  return (
    <li
      className={cx(styles.badge, !got && styles.badgeLocked, fresh && styles.badgeFresh)}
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
  const location = useLocation()
  const navState = location.state as { rewards?: Reward[] } | null
  const [rewards, setRewards] = useState<Reward[] | null>(() => {
    const list = navState?.rewards
    return list?.length && !reducedMotion() ? list : null
  })
  const [seenKey, setSeenKey] = useState(location.key)
  if (location.key !== seenKey) {
    setSeenKey(location.key)
    if (navState?.rewards?.length && !reducedMotion()) setRewards(navState.rewards)
  }
  useEffect(() => {
    prefetchSupportMilestone()
  }, [])
  useEffect(() => {
    const current = location.state as { rewards?: Reward[] } | null
    if (!current?.rewards) return
    navigate(location.pathname, { replace: true, state: null })
  }, [location, navigate])
  const access = useAccess()
  const [now] = useState(() => Date.now())
  const plan = activePlan(access, now)
  const [signOutOpen, setSignOutOpen] = useState(false)
  const [activity, setActivity] = useState<'calendar' | 'xp'>('calendar')
  const [sheet, setSheet] = useState<
    'activity' | 'badges' | 'look' | 'streak' | 'install' | 'readiness' | 'share' | null
  >(null)
  const { mode: installMode, install: installApp } = useInstallPrompt()
  const { auth, user, progress, srs } = useLearnedView()
  const stats = useStats()
  const hold = useRewardHold()
  const shownStreak = Math.max(0, stats.streak - hold.streak)
  const shownXp = Math.max(0, stats.xp - hold.xp)
  const koban = useKoban()
  const mascot = useMascot()
  const catName = useCatName()
  const savedLook = useCatLook()
  const [draftLook, setDraftLook] = useState<CatLook>(savedLook)
  const [draftName, setDraftName] = useState('')
  const [draftMascot, setDraftMascot] = useState(mascot)
  const guest = auth.status !== 'linked'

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
  const { city } = useCity(useCourseView())
  const admin = useAdmin()
  const levelProgress = cityLevelProgressOf(course, progress, city.meta.id, admin)
  const levelExam = levelProgress ? levelExamOf(course, progress, levelProgress.level, admin) : null
  const allCities = useMemo(() => citiesOf(course), [])
  const cityVisible = (id: string) => {
    const entry = allCities.find((item) => item.id === id)
    if (entry && isUpcomingLevel(entry.jlptLevel ?? '')) return false
    return admin || !HIDDEN_CITIES.includes(id)
  }
  const routeKana = useMemo(
    () =>
      ROUTE_KANA.filter((kana) => {
        const entry = allCities.find((item) => item.kana === kana)
        return !entry || cityVisible(entry.id)
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [allCities, admin],
  )
  const visited = (user?.settings.arrivals ?? []).filter(cityVisible)
  const learnedSrs = useMemo(() => learnedSrsOf(srs.items, srs.words), [srs.items, srs.words])
  const level = levelProgress?.level
  const readinessLevel =
    level === 'N5'
      ? 'N5'
      : level === 'N4'
        ? 'N4'
        : level === 'N3'
          ? 'N3'
          : level === 'N2'
            ? 'N2'
            : null
  const coverage = (levelProgress?.percent ?? 0) / 100
  const readiness = useMemo(
    () =>
      readinessLevel === null
        ? null
        : levelReadinessOf(readinessLevel, progress, learnedSrs, itemsById, coverage, admin),
    [readinessLevel, coverage, progress, learnedSrs, admin],
  )
  const counts = useMemo(() => learningCounts(learnedSrs, itemsById), [learnedSrs])
  // Angka kata sama dengan tab Kata: kata Paw yang sudah dikenalkan di peta.
  const { open: openCities } = useOpenCities()
  const wordCount = pawWordCount(openCities, srs.items).introduced
  const pawsDone = [paw01, paw02, ...pawCourse].filter((paw) => {
    const pawCity = pawCityOf(paw.id)
    return (!pawCity || cityVisible(pawCity)) && pawEvidence(progress, 'palm', paw.id)
  }).length
  const calendar = calendarDays(stats.today)
  const active = (day: string) => user?.history[day] !== undefined
  const activeDays = calendar.filter(active).length
  const earned = BADGE_IDS.filter(
    (id) =>
      user?.badges[id] !== undefined && (id !== 'lulus-simulasi-n2' || simulationReleased('N2')),
  )
  const isFreshBadge = (id: BadgeId) => {
    const earnedAt = user?.badges[id]
    return earnedAt !== undefined && stats.now - earnedAt < FRESH_BADGE_MS
  }
  const badges = [
    ...earned,
    ...BADGE_IDS.filter(
      (id) => !earned.includes(id) && (id !== 'lulus-simulasi-n2' || simulationReleased('N2')),
    ),
  ]
  const week = calendar.slice(-7)

  return (
    <main className={styles.profile}>
      <ProfileHero
        catLabel={t.home.catLabel(catName)}
        name={guest ? null : (user?.displayName ?? null)}
        now={stats.now}
        goalDone={stats.goalDone >= stats.goal}
        srs={learnedSrs}
      />

      <div className={styles.identity}>
        <h1 className={page.title}>
          {guest ? t.profile.guest : (user?.displayName ?? t.profile.guest)}
        </h1>
        <Button
          variant="ghost"
          icon={<Icon name="share" size={16} />}
          className={styles.shareButton}
          onClick={() => setSheet('share')}
        >
          {t.share.button}
        </Button>
      </div>

      <div className={styles.body}>
        <section className={styles.journeyCard} aria-labelledby="perjalanan">
          <h2 id="perjalanan" className="sr-only">
            {t.profile.journeyTitle}
          </h2>
          {levelProgress && (
            <div className={styles.levelProgress}>
              <h3 className={styles.levelLabel}>{levelProgress.level}</h3>
              <ProgressBar
                value={levelProgress.percent / 100}
                label={t.profile.levelProgress(levelProgress.level, levelProgress.percent)}
                valueText={levelProgress.cities
                  .map(({ city, kind, done, total }) =>
                    (kind === 'paws' ? t.profile.levelPaws : t.profile.levelUnits)(
                      city,
                      done,
                      total,
                    ),
                  )
                  .join('; ')}
                tone="gold"
              />
              {readiness && readinessLevel && (
                <>
                  <button
                    type="button"
                    className={styles.readiness}
                    onClick={() => setSheet('readiness')}
                  >
                    {[
                      {
                        key: 'ready',
                        value: `${readiness.percent}%`,
                        label: t.profile.n5Readiness,
                        full: t.profile.n5ReadinessLabel(readinessLevel, readiness.percent),
                      },
                      {
                        key: 'memory',
                        value: `${readiness.memoryTotal ? Math.round((readiness.memoryDone / readiness.memoryTotal) * 100) : 0}%`,
                        label: t.profile.n5Memory,
                        full: t.profile.n5MemoryLabel(
                          readinessLevel,
                          readiness.memoryDone,
                          readiness.memoryTotal,
                        ),
                      },
                      {
                        key: 'sim',
                        value:
                          readiness.bestSimPercent === null ? '–' : `${readiness.bestSimPercent}%`,
                        label: t.profile.n5Sim,
                        full: t.profile.n5SimLabel(readinessLevel, readiness.bestSimPercent),
                      },
                    ].map(({ key, value, label, full }) => (
                      <span
                        key={key}
                        className={cx(
                          styles.readinessCell,
                          key === 'ready' && styles.readinessMain,
                        )}
                      >
                        <span className="sr-only">{full}</span>
                        <span className={styles.readinessValue} aria-hidden="true">
                          {value}
                        </span>
                        <span className={styles.readinessLabel} aria-hidden="true">
                          {label}
                        </span>
                      </span>
                    ))}
                    <span className="sr-only">{t.profile.n5ReadinessMore}</span>
                  </button>
                </>
              )}
              {levelExam?.unlocked && (
                <Button
                  variant="ghost"
                  className={styles.examLink}
                  onClick={() => navigate(`/ujian-jlpt/${levelProgress.level}`)}
                >
                  {t.jlpt.exam(levelProgress.level)}
                </Button>
              )}
            </div>
          )}
        </section>

        <dl className={styles.learningStats} aria-label={t.profile.learnedTitle}>
          {[
            { label: t.profile.pawsDone, value: pawsDone, icon: <Paw size={22} /> },
            { label: t.profile.words, value: wordCount, icon: <Icon name="cards" size={22} /> },
            { label: t.profile.kanji, value: counts.kanji, icon: <Icon name="blocks" size={22} /> },
          ].map(({ label, value, icon }) => (
            <div className={styles.learningStat} key={label}>
              <dt>{label}</dt>
              <dd>
                {icon}
                <span>{formatNumber(value)}</span>
              </dd>
            </div>
          ))}
        </dl>

        {guest && (
          <section className={styles.guest}>
            <p className={page.small}>{t.profile.guestBody}</p>
            <Button block onClick={() => navigate('/masuk?mode=daftar&dari=%2Fprofil')}>
              {t.profile.createAccount}
            </Button>
          </section>
        )}

        <section className={page.card} aria-labelledby="target-harian">
          <div className={page.cardHead}>
            <h2 id="target-harian" className={page.cardTitle}>
              {t.desktop.goalTitle}
            </h2>
            <span className={page.small}>
              {t.desktop.goalBody(Math.min(stats.goalDone, stats.goal), stats.goal)}
            </span>
          </div>
          <ProgressBar
            value={stats.goalDone / Math.max(1, stats.goal)}
            label={t.home.dailyGoalAria(Math.min(stats.goalDone, stats.goal), stats.goal)}
          />
          {stats.goalDone >= stats.goal && <p className={page.small}>{t.desktop.goalDone}</p>}
        </section>

        <div className={styles.stats}>
          <button
            type="button"
            className={styles.stat}
            aria-label={`${stats.streak} ${t.profile.stats.streak}`}
            onClick={() => setSheet('streak')}
          >
            <Paw size={24} className={stats.streak > 0 ? styles.streakOn : styles.streakOff} />
            <span className={styles.statValue} data-reward-target="streak">
              {shownStreak}
            </span>
          </button>
          <div
            className={styles.stat}
            role="img"
            aria-label={`${formatNumber(stats.xp)} ${t.profile.stats.xp}`}
          >
            <XpIcon />
            <span className={styles.statValue} data-reward-target="xp">
              {formatNumber(shownXp)}
            </span>
          </div>
        </div>

        <section className={page.card} aria-labelledby="cap-stasiun">
          <div className={page.cardHead}>
            <h2 id="cap-stasiun" className={page.cardTitle}>
              {t.city.stampsTitle}
            </h2>
            <span className={styles.stageChip}>
              {t.city.stampsCount(visited.length, routeKana.length)}
            </span>
          </div>
          <ul className={styles.stamps}>
            {routeKana.map((kana) => {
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
                    {done && city ? <KanjiRuby text={city.kanji} kana={city.kana} /> : kana}
                  </span>
                </li>
              )
            })}
          </ul>
        </section>

        <section className={page.card}>
          <div className={styles.catRow}>
            <Cat size={64} animated={false} label="" />
            <div className={styles.catText}>
              <h2 className={styles.cardTitle}>{catName}</h2>
              <KobanAmount className={page.micro}>{t.koban.amount(koban)}</KobanAmount>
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

        <button type="button" className={feed.entry} onClick={() => navigate('/feed-atum')}>
          <FeedCat small />
          <span className={feed.entryText}>
            <span className={feed.entryTitle}>{t.feed.title}</span>
            <span className={page.small}>{t.feed.entry}</span>
          </span>
          <Icon name="chevronRight" size={20} className={page.muted} />
        </button>

        <div className={page.list}>
          <button
            type="button"
            className={cx(page.row, page.rowButton)}
            onClick={() => navigate('/beli')}
          >
            <Icon name="ticket" size={22} className={styles.menuIcon} />
            <span className={page.grow}>{t.profile.plan}</span>
            <span className={page.small}>
              {plan ? t.profile.planNames[plan.kind] : t.profile.planFree}
            </span>
            <Icon name="chevronRight" size={20} className={styles.menuIcon} />
          </button>
        </div>

        <section className={page.card} aria-labelledby="aktivitas">
          <div className={page.cardHead}>
            <h2 id="aktivitas" className={page.cardTitle}>
              {t.profile.activityTitle}
            </h2>
            <span className={page.small}>{t.profile.weekCount(week.filter(active).length)}</span>
          </div>
          <CalendarGrid
            days={week}
            today={stats.today}
            active={active}
            restDays={stats.restDates}
          />
          <Button variant="ghost" onClick={() => setSheet('activity')}>
            {t.profile.seeMonth}
          </Button>
        </section>

        <section className={page.card} aria-labelledby="lencana">
          <div className={page.cardHead}>
            <h2 id="lencana" className={page.cardTitle}>
              {t.profile.badgesTitle}
            </h2>
            <span className={page.small}>
              {t.profile.badgesCount(earned.length, badges.length)}
            </span>
          </div>
          <ul className={styles.badgeGrid}>
            {badges.slice(0, BADGE_PREVIEW).map((id) => (
              <BadgeChip key={id} id={id} got={earned.includes(id)} fresh={isFreshBadge(id)} />
            ))}
          </ul>
          <Button variant="ghost" onClick={() => setSheet('badges')}>
            {t.profile.seeBadges}
          </Button>
        </section>

        <LettersCard />

        <div className={cx(page.list, styles.menu)}>
          {installMode && (
            <button
              type="button"
              className={cx(page.row, page.rowButton)}
              onClick={() => {
                if (installMode === 'ios') setSheet('install')
                else void installApp()
              }}
            >
              <Icon name="download" size={22} className={styles.menuIcon} />
              <span className={page.grow}>{t.settings.install}</span>
              <Icon name="chevronRight" size={20} className={styles.menuIcon} />
            </button>
          )}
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
        <nav className={page.list} aria-label={t.about.followTitle}>
          {(Object.keys(SOCIAL_LINKS) as SocialKey[]).map((key) => (
            <a
              key={key}
              href={SOCIAL_LINKS[key]}
              target="_blank"
              rel="noopener noreferrer"
              className={cx(page.row, page.rowButton)}
            >
              <Icon name={SOCIAL_ICONS[key]} size={22} className={styles.menuIcon} />
              <span className={page.grow}>
                {t.about.social[key]} {SOCIAL_HANDLE}
              </span>
              <Icon name="chevronRight" size={20} className={styles.menuIcon} />
            </a>
          ))}
        </nav>
      </div>
      <BottomSheet
        open={sheet === 'readiness'}
        onClose={() => setSheet(null)}
        title={t.profile.n5ReadinessTitle(readinessLevel ?? 'N5')}
      >
        {(() => {
          const lines = t.profile.n5ReadinessHelp(readinessLevel ?? 'N5')
          const icons = ['star', 'review', 'trophy'] as const
          const cards = lines.slice(0, 3)
          const disclaimer = lines[3]
          return (
            <div className={styles.readinessSheet}>
              <ul className={styles.readinessHelp}>
                {cards.map((line, index) => {
                  const sep = line.indexOf(':')
                  const label = sep > 0 ? line.slice(0, sep) : ''
                  const body = sep > 0 ? line.slice(sep + 1).trim() : line
                  return (
                    <li key={line} className={styles.readinessCard}>
                      <span className={styles.readinessIcon} aria-hidden="true">
                        <Icon name={icons[index] ?? 'info'} size={18} />
                      </span>
                      <p className={styles.readinessCopy}>
                        {label && (
                          <strong className={styles.readinessLabel}>
                            {label}
                            <span className="sr-only">: </span>
                          </strong>
                        )}
                        <span className={styles.readinessBody}>{body}</span>
                      </p>
                    </li>
                  )
                })}
              </ul>
              {disclaimer && (
                <p className={styles.readinessNote}>
                  <Icon name="info" size={16} className={styles.readinessNoteIcon} />
                  <span>{disclaimer}</span>
                </p>
              )}
            </div>
          )
        })()}
      </BottomSheet>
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
            <CalendarGrid
              days={calendar}
              today={stats.today}
              active={active}
              restDays={stats.restDates}
            />
          ) : (
            <BarChart bars={bars} caption={t.profile.chartTitle} height={140} />
          )}
        </div>
      </BottomSheet>
      <BottomSheet
        open={sheet === 'look'}
        onClose={() => setSheet(null)}
        title={t.look.title}
        className={styles.lookSheet}
        footer={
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
        }
      >
        <div className={styles.lookEditor}>
          <CatLooks
            mascot={draftMascot}
            look={draftLook}
            name={draftName}
            onLook={setDraftLook}
            onName={setDraftName}
            onMascot={setDraftMascot}
          />
        </div>
      </BottomSheet>
      <BottomSheet
        open={sheet === 'badges'}
        onClose={() => setSheet(null)}
        title={`${t.profile.badgesTitle} (${t.profile.badgesCount(earned.length, badges.length)})`}
      >
        <ul className={styles.badgeList}>
          {badges.map((id) => {
            const got = earned.includes(id)
            const fresh = isFreshBadge(id)
            return (
              <li
                key={id}
                className={cx(
                  styles.badgeRow,
                  !got && styles.badgeLocked,
                  fresh && styles.badgeFresh,
                )}
              >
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
                    {!got && `, ${t.profile.badgeLocked}`}
                  </span>
                </span>
              </li>
            )
          })}
        </ul>
      </BottomSheet>
      <SignOutModal open={signOutOpen} onClose={() => setSignOutOpen(false)} />
      <StreakSheet open={sheet === 'streak'} onClose={() => setSheet(null)} />
      <InstallSheet open={sheet === 'install'} onClose={() => setSheet(null)} />
      <ShareProgressSheet
        variant="profile"
        open={sheet === 'share'}
        onClose={() => setSheet(null)}
      />
      {rewards && (
        <RewardFly rewards={rewards} streak={stats.streak} onDone={() => setRewards(null)} />
      )}
    </main>
  )
}

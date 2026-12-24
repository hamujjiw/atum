import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { BottomSheet, Button, Cat, Icon } from '@/components/ui'
import { KobanIcon } from '@/components/app/KobanIcon'
import { DrillGrid, DrillTile } from '@/components/app/DrillTile'
import page from '@/components/app/Page.module.css'
import { KOBAN, weekDates } from '@/domain/closet'
import { localDate } from '@/domain/dates'
import { kanaPassed } from '@/domain/kanaGate'
import {
  GOAL_DAYS,
  goalDays,
  rankDayXp,
  rankRows,
  suggestRankName,
  type RankBoard,
  type RankLevel,
} from '@/domain/rank'
import { RANK_DAY_CAP, RANK_REPEAT_CAP, RANK_REPEAT_FROM } from '@/domain/rankLimits'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { useCity } from '@/hooks/useCity'
import { useCourseView } from '@/hooks/useCourseView'
import { useNow } from '@/hooks/useNow'
import { cx } from '@/lib/cx'
import { rankService } from '@/services/rankService'
import { t } from '@/strings'
import { RankName } from './RankName'
import styles from './Rank.module.css'

type Row = ReturnType<typeof rankRows>[number]

const nameOf = (row: Row) => (row.me ? t.rank.you : row.name)
const catOf = (row: Row) => row.cat ?? t.mascots[row.mascot].name

/** Nama pengguna dan kucingnya; nama kucing pindah baris utuh kalau tidak muat. */
const Names = ({ row }: { row: Row }) => (
  <span>
    {nameOf(row)}{' '}
    <span className={styles.catName}>
      &amp;{'\u00a0'}
      {catOf(row)}
    </span>
  </span>
)

const Face = ({ row, size }: { row: Row; size: number }) => (
  <span className={styles.face} style={{ width: size, height: size }} aria-hidden="true">
    <Cat
      face
      mascot={row.mascot}
      look={row.look}
      wear={row.wear}
      size={size}
      animated={false}
      label=""
    />
    {row.champion && <Icon name="crown" size={Math.round(size * 0.45)} className={styles.crown} />}
  </span>
)

const Tag = ({ plan }: { plan: 'maneki' | 'pass' }) => (
  <span className={styles.tag} data-plan={plan} data-tahap={plan === 'pass' ? 6 : undefined}>
    <Icon name={plan === 'maneki' ? 'maneki' : 'sakura'} size={plan === 'maneki' ? 14 : 12} />
    {t.rank.tags[plan]}
  </span>
)

const Prize = ({ koban, size = 20 }: { koban: number; size?: number }) => (
  <span className={styles.prize}>
    <KobanIcon size={size} />
    {koban}
  </span>
)

function Board({
  board,
  done,
  onRewards,
  onName,
}: {
  board: RankBoard
  done: number
  onRewards: () => void
  onName: () => void
}) {
  const rows = rankRows(board, useAppState().user?.history ?? {})
  const top = rows.filter((row) => row.xp > 0).slice(0, 3)
  const rest = rows.slice(top.length)
  return (
    <>
      {top.length > 0 && (
        <ol className={cx(styles.gold, styles.podium)} data-tour="rank-podium">
          {top.map((row, index) => (
            <li key={index} data-place={index + 1}>
              <span className={styles.medal}>
                <Face row={row} size={index === 0 ? 76 : 60} />
                <b aria-label={t.rank.place(row.place)}>{row.place}</b>
              </span>
              <span className={styles.podiumName}>
                <Names row={row} />
              </span>
              <span className={styles.xp}>{t.rank.xp(row.xp)}</span>
              {row.champion && <span className="sr-only">{t.rank.champion}</span>}
              {row.plan && <Tag plan={row.plan} />}
            </li>
          ))}
        </ol>
      )}
      <button
        type="button"
        className={cx(page.card, styles.goal)}
        data-tour="rank-goal"
        onClick={onRewards}
      >
        <span className={styles.goalText}>
          <strong>{t.rank.goal}</strong>
          <span className={styles.dots} role="img" aria-label={t.rank.days(done, GOAL_DAYS)}>
            {Array.from({ length: GOAL_DAYS }, (_, index) => (
              <i key={index} data-on={index < done || undefined} />
            ))}
          </span>
        </span>
        <Prize koban={KOBAN.minggu} />
      </button>
      <DrillGrid>
        <DrillTile icon="trophy" title={t.rank.rewards} onClick={onRewards} />
        <DrillTile icon="pencil" title={t.rank.editName} onClick={onName} />
      </DrillGrid>
      {rest.length > 0 && (
        <ol className={cx(page.list, styles.list)} aria-label={t.rank.list}>
          {rest.map((row, index) => (
            <li key={index} data-me={row.me || undefined}>
              <b className={styles.place} aria-label={t.rank.place(row.place)}>
                {row.place}
              </b>
              <Face row={row} size={44} />
              <span className={styles.who}>
                <span className={styles.name}>
                  <Names row={row} />
                </span>
                <span className={styles.level}>
                  {row.level === 'Kana' ? t.rank.kana : row.level}
                  {row.champion && <span className={styles.champion}>{t.rank.champion}</span>}
                </span>
              </span>
              <span className={styles.score}>
                <span className={styles.xp}>{t.rank.xp(row.xp)}</span>
                {row.plan && <Tag plan={row.plan} />}
              </span>
            </li>
          ))}
        </ol>
      )}
    </>
  )
}

const HOW_ICONS = ['bolt', 'review', 'user', 'clock'] as const

function HowTo({ week }: { week: string }) {
  const [study = '', ...others] = t.rank.how
  return (
    <ul className={styles.how}>
      {[study, t.rank.repeat(week < RANK_REPEAT_FROM), ...others].map((line, index) => (
        <li key={line}>
          <Icon name={HOW_ICONS[index] ?? 'info'} size={18} />
          {line}
        </li>
      ))}
    </ul>
  )
}

function PrizeCard() {
  return (
    <div className={styles.gold}>
      <h2>{t.rank.prizeTitle}</h2>
      <ul className={styles.tiles}>
        {t.rank.prizePlaces.map((place, index) => (
          <li key={place}>
            <Prize koban={Number(t.rank.rewardRows[index]?.[1])} />
            <span>{place}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function PrizeSheet() {
  const [prizes, setPrizes] = useState(rankService.won)
  const close = () => {
    rankService.seenPrizes()
    setPrizes([])
  }
  return (
    <BottomSheet
      open={prizes.length > 0}
      onClose={close}
      title={t.rank.wonTitle}
      footer={
        <Button block onClick={close}>
          {t.rank.wonDone}
        </Button>
      }
    >
      <ul className={styles.rewards}>
        {prizes.map((prize) => (
          <li key={prize.week}>
            {t.rank.place(prize.place)}
            <Prize koban={prize.koban} />
          </li>
        ))}
      </ul>
    </BottomSheet>
  )
}

// Papan terakhir di sesi ini, tampil dulu selagi yang terbaru dimuat.
let lastBoard: { uid: string | undefined; board: RankBoard } | null = null

export function Rank() {
  const { auth, user, progress } = useAppState()
  const navigate = useNavigate()
  const now = useNow()
  const { city } = useCity(useCourseView())
  const level = (kanaPassed(progress.kana) ? city.meta.jlptLevel : 'Kana') as RankLevel
  const guest = rankService.cloud && !auth.uid
  const loaded = useAsync(
    () => (guest ? Promise.resolve(null) : rankService.load(level)),
    [auth.uid, guest],
  )
  const [saved, setSaved] = useState<{ uid: string | undefined; board: RankBoard } | null>(null)
  const [sheet, setSheet] = useState<'rewards' | 'name' | null>(null)
  const [leaveFailed, setLeaveFailed] = useState(false)
  const fresh = saved && saved.uid === auth.uid ? saved.board : loaded.data
  useEffect(() => {
    if (fresh) lastBoard = { uid: auth.uid, board: fresh }
  }, [fresh, auth.uid])
  const board =
    fresh ??
    (!guest && loaded.status === 'loading' && lastBoard?.uid === auth.uid
      ? (lastBoard?.board ?? null)
      : null)
  const put = (next: RankBoard) => {
    setSaved({ uid: auth.uid, board: next })
    setSheet(null)
  }
  const done = Math.min(
    GOAL_DAYS,
    goalDays(user?.history ?? {}, localDate(now), user?.onboarding?.dailyGoal ?? 2),
  )

  const today = user?.history[localDate(now)]
  const week = board?.week ?? weekDates(localDate(now))[0] ?? ''
  const limit =
    rankDayXp(today, week) >= RANK_DAY_CAP
      ? t.rank.full
      : week >= RANK_REPEAT_FROM && (today?.repeat ?? 0) >= RANK_REPEAT_CAP
        ? t.rank.repeatFull
        : null

  const leave = async () => {
    if (!board) return
    const ok = await rankService.leave()
    setLeaveFailed(!ok)
    if (ok) put({ ...board, name: null, rows: [] })
  }

  return (
    <section className={page.page}>
      <header className={styles.head}>
        <h1 className={page.title}>{t.rank.title}</h1>
        {board?.name && (
          <p className={page.small}>
            {t.rank.left(Math.max(1, Math.ceil((board.endsAt - now) / 86_400_000)))}
          </p>
        )}
        {board?.name && !board.hidden && limit && <p className={styles.full}>{limit}</p>}
      </header>

      {guest || (board && !board.name) ? (
        <div className={styles.join}>
          <PrizeCard />
          <HowTo week={week} />
          {guest ? (
            <Button block onClick={() => navigate('/masuk?mode=daftar&dari=%2Fperingkat')}>
              {t.rank.signIn}
            </Button>
          ) : (
            <RankName
              name={suggestRankName(user?.displayName)}
              level={level}
              action={t.rank.join}
              onSaved={put}
            />
          )}
        </div>
      ) : board?.hidden ? (
        <p className={styles.message}>{t.rank.hidden}</p>
      ) : board ? (
        <Board
          board={board}
          done={done}
          onRewards={() => setSheet('rewards')}
          onName={() => {
            setLeaveFailed(false)
            setSheet('name')
          }}
        />
      ) : loaded.status === 'failed' ? (
        <div className={styles.join} role="alert">
          <p>{t.rank.failed}</p>
          <Button variant="secondary" onClick={loaded.retry}>
            {t.rank.retry}
          </Button>
        </div>
      ) : (
        <p className={styles.message} role="status">
          {t.rank.loading}
        </p>
      )}

      <BottomSheet
        open={sheet === 'rewards'}
        onClose={() => setSheet(null)}
        title={t.rank.sheetTitle}
      >
        {board?.name && <HowTo week={week} />}
        <ul className={styles.rewards}>
          {t.rank.rewardRows.map(([label, koban]) => (
            <li key={label}>
              {label}
              <Prize koban={Number(koban)} />
            </li>
          ))}
        </ul>
        <p className={styles.note}>{t.rank.sheetNote}</p>
      </BottomSheet>
      <BottomSheet open={sheet === 'name'} onClose={() => setSheet(null)} title={t.rank.editName}>
        {sheet === 'name' && board?.name && (
          <>
            <RankName name={board.name} level={level} action={t.rank.save} onSaved={put} />
            <Button block variant="ghost" onClick={() => void leave()}>
              {t.rank.leave}
            </Button>
            {leaveFailed && (
              <p className={styles.note} data-error role="alert">
                {t.rank.saveFailed}
              </p>
            )}
          </>
        )}
      </BottomSheet>
      {board && <PrizeSheet key={board.week} />}
    </section>
  )
}

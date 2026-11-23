import { useEffect, useState, type ReactNode } from 'react'
import { Button, Icon, Jp } from '@/components/ui'
import { KanjiRuby } from '@/components/ui/KanjiRuby'
import { ROUTE_KANA, ticketWait } from '@/domain/city'
import type { CityView } from '@/domain/courseView'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './CityBoard.module.css'

// Bertahan saat peta ditinggalkan, supaya kembali dari pelajaran tidak memutar reveal lagi.
let lastMapCity: string | undefined

/**
 * Siluet kota yang samar di belakang papan: bangunan khas di kiri dan kanan, deret gedung atau bukit di tengah.
 * Bagian tengah diregangkan mengikuti lebar papan, bangunan khasnya tidak.
 */
const SKYLINES: Record<string, { left: ReactNode; middle: ReactNode; right: ReactNode }> = {
  // Fukuoka saat senja: PayPay Dome dan hotel di tepi teluk, dua lapis gedung Tenjin, Fukuoka Tower di depan matahari.
  fukuoka: {
    left: (
      <>
        <g className={styles.skyBack}>
          <rect x="30" y="30" width="14" height="34" />
          <rect x="128" y="34" width="12" height="30" />
        </g>
        <path className={styles.skySea} d="M0 64V50Q46 30 92 50V64Z" />
        <path className={styles.skyBack} d="M98 64V24Q104 17 112 23V64Z" />
        <rect className={styles.skyCity} x="114" y="44" width="14" height="20" />
        <rect className={styles.skySea} x="0" y="60" width="140" height="4" />
      </>
    ),
    middle: (
      <>
        <path
          className={styles.skyBack}
          d="M0 64V34H14V24H28V38H40V20H52V32H66V26H80V40H96V22H110V34H124V28H138V38H152V18H164V30H178V36H200V64Z"
        />
        <path
          className={styles.skyCity}
          d="M0 64V50H10V40H22V46H34V36H44V48H56V42H70V52H82V38H94V46H108V54H120V44H132V50H146V40H158V48H170V56H184V46H200V64Z"
        />
        <rect className={styles.skySea} x="0" y="60" width="200" height="4" />
      </>
    ),
    right: (
      <>
        <circle className={styles.skySun} cx="40" cy="30" r="13" />
        <g className={styles.skyCity}>
          <rect x="2" y="46" width="12" height="18" />
          <rect x="16" y="38" width="14" height="26" />
          <rect x="80" y="48" width="12" height="16" />
        </g>
        <g className={styles.skySea}>
          <path d="M52 64L60.5 12H63.5L72 64Z" />
          <rect x="61.3" y="0" width="1.4" height="12" />
          <rect x="57.5" y="15" width="9" height="4" rx="1" />
          <rect x="0" y="60" width="96" height="4" />
        </g>
      </>
    ),
  },
  // Hiroshima: Kubah Genbaku di antara pepohonan, dua lapis bukit Miyajima, torii merah di depan matahari.
  hiroshima: {
    left: (
      <>
        <g className={styles.skyHill}>
          <circle cx="4" cy="56" r="9" />
          <circle cx="84" cy="54" r="10" />
          <circle cx="98" cy="57" r="8" />
        </g>
        <g className={styles.skyStone}>
          <path
            d="M6 64V38H28V26H52V38H74V64ZM12 44H18V52H12ZM24 44H30V52H24ZM50 44H56V52H50ZM62 44H68V52H62Z"
            fillRule="evenodd"
          />
          <path
            d="M28 26Q40 2 52 26M40 8V26M33 14L31 26M47 14L49 26M30 20H50"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
        </g>
      </>
    ),
    middle: (
      <>
        <path className={styles.skyBack} d="M0 64V40Q40 14 80 32Q120 6 160 28Q184 22 200 34V64Z" />
        <path className={styles.skyHill} d="M0 64V48Q30 30 60 42Q92 22 124 38Q160 28 200 46V64Z" />
        <rect className={styles.skySea} x="0" y="60" width="200" height="4" />
      </>
    ),
    right: (
      <>
        <circle className={styles.skySun} cx="46" cy="30" r="14" />
        <g className={styles.skyTorii}>
          <path d="M6 14Q46 6 86 14V19Q46 12 6 19Z" />
          <rect x="18" y="19" width="6" height="40" />
          <rect x="68" y="19" width="6" height="40" />
          <rect x="12" y="28" width="68" height="4" />
          <rect x="43" y="19" width="6" height="9" />
        </g>
        <rect className={styles.skySea} x="0" y="58" width="96" height="6" />
      </>
    ),
  },
  // Okayama: kastel gagak hitam bertingkat di tepi Sungai Asahi, pepohonan Kōrakuen, paviliun taman di depan matahari.
  okayama: {
    left: (
      <>
        <g className={styles.skyBack}>
          <rect x="0" y="38" width="16" height="26" />
          <rect x="116" y="34" width="14" height="30" />
        </g>
        <g className={styles.skyHill}>
          <circle cx="12" cy="55" r="9" />
          <circle cx="26" cy="57" r="7" />
          <circle cx="110" cy="56" r="8" />
          <circle cx="126" cy="54" r="9" />
        </g>
        <path className={styles.skyStone} d="M38 62L44 49H88L94 62Z" />
        <path
          className={styles.skyCity}
          d="M46 49V40H38L49 34H83L94 40H86V49ZM52 42H56V46H52ZM64 42H68V46H64ZM76 42H80V46H76Z
             M50 34V28H44L55 23H77L88 28H82V34Z
             M60 23L66 18L72 23Z
             M55 23V17H49L59 11H73L83 17H77V23Z
             M60 11V7H72V11Z"
          fillRule="evenodd"
        />
        <g className={styles.skySun}>
          <rect x="58" y="4" width="3" height="4" rx="1" />
          <rect x="71" y="4" width="3" height="4" rx="1" />
        </g>
        <rect className={styles.skySea} x="0" y="60" width="140" height="4" />
      </>
    ),
    middle: (
      <>
        <path
          className={styles.skyBack}
          d="M0 64V44H16V38H30V46H48V36H62V44H200V64ZM120 64V40H136V34H150V42H170V38H186V46H200V64Z"
        />
        <path
          className={styles.skyHill}
          d="M0 64V52Q8 42 18 48Q28 38 40 46Q50 40 58 48Q72 30 90 44Q104 38 114 48Q126 40 138 47Q150 36 164 46Q176 42 186 49Q194 44 200 50V64Z"
        />
        <path className={styles.skySea} d="M0 64V57Q50 54 100 57T200 57V64Z" />
      </>
    ),
    right: (
      <>
        <circle className={styles.skySun} cx="54" cy="28" r="13" />
        <circle className={styles.skyHill} cx="86" cy="50" r="10" />
        <g className={styles.skyStone}>
          <path d="M4 38L18 30H46L60 38Z" />
          <rect x="10" y="38" width="4" height="16" />
          <rect x="30" y="38" width="4" height="16" />
          <rect x="50" y="38" width="4" height="16" />
          <rect x="6" y="52" width="52" height="4" />
          <path d="M62 58Q72 46 82 58" fill="none" stroke="currentColor" strokeWidth="3" />
        </g>
        <rect className={styles.skySea} x="0" y="58" width="96" height="6" />
      </>
    ),
  },
}

export function CitySkyline({ city }: { city: string }) {
  const art = SKYLINES[city]
  if (!art) return null
  return (
    <span className={styles.skyline} aria-hidden="true">
      <svg viewBox="0 0 140 64" className={styles.skyLeft}>
        {art.left}
      </svg>
      <svg viewBox="0 0 200 64" preserveAspectRatio="none" className={styles.skyMiddle}>
        {art.middle}
      </svg>
      <svg viewBox="0 0 96 64" className={styles.skyRight}>
        {art.right}
      </svg>
    </span>
  )
}

/** Papan nama stasiun (ekimeihyō): nama kota dan stasiun sebelum dan sesudahnya. */
export function StationSign({
  city,
  compact = false,
  showLevel = true,
}: {
  city: CityView['meta']
  compact?: boolean
  showLevel?: boolean
}) {
  const index = ROUTE_KANA.indexOf(city.kana as (typeof ROUTE_KANA)[number])
  const previous = index > 0 ? ROUTE_KANA[index - 1] : undefined
  const next = index >= 0 ? ROUTE_KANA[index + 1] : undefined
  return (
    <div
      className={cx(styles.sign, compact && styles.signCompact)}
      role="img"
      aria-label={t.city.sign(city.kanji, city.name, showLevel ? city.jlptLevel : undefined)}
    >
      <CitySkyline city={city.id} />
      <span className={styles.signName}>
        <span className={styles.signKanji} lang="ja">
          <KanjiRuby text={city.kanji} kana={city.kana} />
        </span>
        <span className={styles.signLabel}>
          <span className={styles.signRomaji}>{city.name}</span>
          {showLevel && city.jlptLevel && (
            <span className={styles.levelBadge}>{city.jlptLevel}</span>
          )}
        </span>
      </span>
      <span className={styles.signRail}>
        <span lang="ja">{previous ? `← ${previous}` : ''}</span>
        <span lang="ja">{next ? `${next} →` : ''}</span>
      </span>
    </div>
  )
}

/** Kepala peta Belajar: papan stasiun kota yang sedang dibuka dan tombol ganti kota. */
export function CityHeader({
  city,
  index,
  total,
  onChange,
}: {
  city: CityView
  index: number
  total: number
  onChange: () => void
}) {
  const [arriving] = useState(() => lastMapCity !== city.meta.id)
  useEffect(() => {
    lastMapCity = city.meta.id
  }, [city.meta.id])

  return (
    <header className={styles.header} data-arriving={arriving || undefined}>
      <StationSign city={city.meta} />
      <div className={styles.headerRow}>
        <span className={styles.headerSub}>
          {t.city.number(index + 1, total)} · {t.city.units(city.unitsDone, city.unitsTotal)}
        </span>
        <button type="button" className={styles.change} onClick={onChange}>
          <Icon name="map" size={18} strokeWidth={2.2} />
          {t.city.change}
        </button>
      </div>
    </header>
  )
}

/** Gerbang Shinkansen di ujung peta kota: lanjut ke kota berikutnya atau ambil tes tiket. */
export function CityGate({
  from,
  to,
  failedAt,
  now,
  onGo,
  onTicket,
}: {
  from: CityView
  to: CityView
  failedAt: number | undefined
  now: number
  onGo: () => void
  onTicket: () => void
}) {
  const wait = ticketWait(failedAt, now)
  return (
    <section className={cx(styles.gate, to.unlocked && styles.gateOpen)}>
      <div className={styles.ticket}>
        <span className={styles.ticketLabel}>
          <Icon name="train" size={18} strokeWidth={2.2} />
          {t.city.gateLabel}
        </span>
        <span className={styles.ticketRoute}>
          <Jp>{from.meta.kanji}</Jp>
          <Icon name="chevronRight" size={20} strokeWidth={2.6} />
          <Jp>{to.meta.kanji}</Jp>
        </span>
        <span className={styles.ticketNames}>{t.city.gateTitle(from.meta.name, to.meta.name)}</span>
      </div>
      <p className={styles.gateBody}>
        {to.unlocked ? t.city.gateOpenBody(to.meta.name) : t.city.gateLockedBody(from.meta.name)}
      </p>
      {to.unlocked ? (
        <Button block onClick={onGo}>
          {t.city.gateOpen(to.meta.name)}
        </Button>
      ) : (
        <Button
          block
          variant="secondary"
          disabled={wait > 0}
          onClick={onTicket}
          icon={<Icon name="ticket" size={20} strokeWidth={2.2} />}
        >
          {wait > 0 ? t.city.ticketWait(Math.ceil(wait / 3_600_000)) : t.city.ticketTake}
        </Button>
      )}
    </section>
  )
}

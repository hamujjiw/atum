import { Cat, Icon } from '@/components/ui'
import { PIECE_ORDER, PUZZLE_PIECES, type CostumeId } from '@/domain/costume'
import { useStats } from '@/hooks/useStats'
import { cx } from '@/lib/cx'
import { delay } from '@/lib/motion'
import { t } from '@/strings/id'
import { PUZZLE_PATHS, PUZZLE_VIEWBOX } from './puzzleShape'
import styles from './CostumePuzzle.module.css'

interface CostumePuzzleProps {
  costume: CostumeId
  pieces: number
  /** Keping terakhir baru didapat: tutupnya menghilang dan bingkainya berkilau emas. */
  fresh?: boolean
  wait?: number
}

/** Puzzle 12 keping. Gambar di baliknya adalah kucing pengguna memakai kostum hadiah unit. */
export function CostumePuzzle({ costume, pieces, fresh = false, wait = 0 }: CostumePuzzleProps) {
  const { cat } = useStats()
  const shown = new Set<number>(PIECE_ORDER.slice(0, pieces))
  const newest = fresh && pieces > 0 ? PIECE_ORDER[pieces - 1] : undefined
  return (
    <div className={styles.puzzle} role="img" aria-label={t.puzzle.alt(pieces)} style={delay(wait)}>
      <div className={cx(styles.picture, 'mizutama')}>
        <Cat stage={cat.stage} costume={costume} animated={false} size="56%" label="" />
      </div>
      <svg
        viewBox={PUZZLE_VIEWBOX}
        className={styles.grid}
        aria-hidden="true"
        preserveAspectRatio="none"
      >
        {PUZZLE_PATHS.map((d, index) => {
          if (!shown.has(index)) return <path key={index} d={d} className={styles.missing} />
          if (index !== newest) return <path key={index} d={d} className={styles.edge} />
          return (
            <g key={index}>
              <path d={d} className={cx(styles.missing, styles.vanish)} />
              <path d={d} className={styles.fresh} />
            </g>
          )
        })}
      </svg>
    </div>
  )
}

interface PuzzleCardProps {
  costume: CostumeId
  pieces: number
  unitCode: string
  wait?: number
}

/** Kartu di ringkasan sesi: satu keping baru untuk kostum unit. */
export function PuzzleCard({ costume, pieces, unitCode, wait = 0 }: PuzzleCardProps) {
  const left = PUZZLE_PIECES - pieces
  return (
    <section className={styles.card}>
      <div className={styles.head}>
        <span className={styles.badge}>
          <Icon name="puzzle" size={20} strokeWidth={2.4} />
        </span>
        <span className={styles.titles}>
          <span className={styles.title}>{t.puzzle.title}</span>
          <span className={styles.subtitle}>{t.puzzle.subtitle(unitCode)}</span>
        </span>
        <span className={styles.count}>
          {pieces}/{PUZZLE_PIECES}
        </span>
      </div>
      <CostumePuzzle costume={costume} pieces={pieces} fresh wait={wait} />
      <p className={styles.caption}>{left > 0 ? t.puzzle.left(left) : t.puzzle.full}</p>
    </section>
  )
}

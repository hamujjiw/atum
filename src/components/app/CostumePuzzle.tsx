import { Cat, Icon } from '@/components/ui'
import type { CostumeId } from '@/domain/costume'
import { useStats } from '@/hooks/useStats'
import { cx } from '@/lib/cx'
import { delay } from '@/lib/motion'
import { t } from '@/strings/id'
import { PUZZLE_VIEWBOX, puzzleGrid } from './puzzleShape'
import styles from './CostumePuzzle.module.css'

interface CostumePuzzleProps {
  costume: CostumeId
  total: number
  /** Nomor keping yang sudah terpasang. */
  pieces: number[]
  /** Keping terbaru: tutupnya menghilang dan bingkainya berkilau emas. */
  fresh?: number
  wait?: number
}

/** Gambar di balik papan: kucing pengguna memakai kostum itu, di depan sinar yang mengarah ke tengah. */
export function PuzzlePicture({ costume }: { costume: CostumeId }) {
  const { cat } = useStats()
  return (
    <div className={styles.picture}>
      <Cat stage={cat.stage} costume={costume} animated={false} size="84%" label="" />
    </div>
  )
}

/** Papan puzzle kostum: kartu-kartu bergaya tombol yang membuka gambar kucing berkostum. */
export function CostumePuzzle({ costume, total, pieces, fresh, wait = 0 }: CostumePuzzleProps) {
  const shown = new Set(pieces)
  const { faces, edges, gaps } = puzzleGrid(total)
  return (
    <div
      className={styles.puzzle}
      role="img"
      aria-label={t.puzzle.alt(pieces.length, total)}
      style={delay(wait)}
    >
      <PuzzlePicture costume={costume} />
      <svg
        viewBox={PUZZLE_VIEWBOX}
        className={styles.grid}
        aria-hidden="true"
        preserveAspectRatio="none"
      >
        <path d={gaps} className={styles.tray} />
        {faces.map((d, index) => {
          const tone =
            index === fresh ? styles.edgeFresh : shown.has(index) ? styles.edgeShown : styles.edge
          return (
            <g key={index}>
              <path d={edges[index]} className={tone} />
              {!shown.has(index) && <path d={d} className={styles.missing} />}
              {index === fresh && (
                <>
                  <path d={d} className={cx(styles.missing, styles.vanish)} />
                  <path d={d} className={styles.fresh} />
                </>
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

interface PuzzleCardProps {
  costume: CostumeId
  total: number
  pieces: number[]
  fresh: number
  stage: number
  wait?: number
}

/** Kartu di ringkasan sesi: satu keping baru untuk salah satu kostum tahap ini. */
export function PuzzleCard({ costume, total, pieces, fresh, stage, wait = 0 }: PuzzleCardProps) {
  const left = total - pieces.length
  return (
    <section className={styles.card}>
      <div className={styles.head}>
        <span className={styles.badge}>
          <Icon name="puzzle" size={20} strokeWidth={2.4} />
        </span>
        <span className={styles.titles}>
          <span className={styles.title}>{t.puzzle.title}</span>
          <span className={styles.subtitle}>{t.puzzle.subtitle(stage)}</span>
        </span>
        <span className={styles.count}>
          {pieces.length}/{total}
        </span>
      </div>
      <CostumePuzzle costume={costume} total={total} pieces={pieces} fresh={fresh} wait={wait} />
      <p className={styles.caption}>{left > 0 ? t.puzzle.left(left) : t.puzzle.full}</p>
    </section>
  )
}

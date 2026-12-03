import { cx } from '@/lib/cx'
import { formatNumber } from '@/strings'
import styles from './BarChart.module.css'

interface ChartBar {
  key: string
  label: string
  /** Keterangan kecil di bawah label, misalnya kapan diulang. */
  hint?: string
  value: number
  description: string
  emphasis?: boolean
}

interface BarChartProps {
  bars: ChartBar[]
  caption: string
  height?: number
}

export function BarChart({ bars, caption, height = 96 }: BarChartProps) {
  const max = Math.max(1, ...bars.map((bar) => bar.value))
  return (
    <figure className={styles.chart}>
      <div className={styles.plot} style={{ height }} aria-hidden="true">
        {bars.map((bar) => (
          <span key={bar.key} className={styles.col} title={bar.description}>
            <span
              className={cx(
                styles.value,
                bar.value === 0 && styles.valueZero,
                bar.emphasis && styles.valueEmphasis,
              )}
            >
              {formatNumber(bar.value)}
            </span>
            <span className={styles.track}>
              <span
                className={cx(
                  styles.bar,
                  bar.value === 0 && styles.zero,
                  bar.emphasis && bar.value > 0 && styles.barEmphasis,
                )}
                style={{ height: bar.value === 0 ? undefined : `${(bar.value / max) * 100}%` }}
              />
            </span>
          </span>
        ))}
      </div>
      <div className={styles.labels} aria-hidden="true">
        {bars.map((bar) => (
          <span key={bar.key} className={cx(styles.label, bar.emphasis && styles.emphasis)}>
            {bar.label}
            {bar.hint && <span className={styles.hint}>{bar.hint}</span>}
          </span>
        ))}
      </div>
      <table className="sr-only">
        <caption>{caption}</caption>
        <tbody>
          {bars.map((bar) => (
            <tr key={bar.key}>
              <td>{bar.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}

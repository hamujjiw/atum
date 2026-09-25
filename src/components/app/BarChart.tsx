import { cx } from '@/lib/cx'
import { formatNumber } from '@/strings/id'
import styles from './BarChart.module.css'

export interface ChartBar {
  key: string
  label: string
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
            <span className={styles.value}>{formatNumber(bar.value)}</span>
            <span
              className={cx(styles.bar, bar.value === 0 && styles.zero)}
              style={{ height: bar.value === 0 ? undefined : `${(bar.value / max) * 100}%` }}
            />
          </span>
        ))}
      </div>
      <div className={styles.labels} aria-hidden="true">
        {bars.map((bar) => (
          <span key={bar.key} className={cx(bar.emphasis && styles.emphasis)}>
            {bar.label}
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

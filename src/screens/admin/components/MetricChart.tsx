import { useId, useState } from 'react'
import { cx } from '@/lib/cx'
import { fmtNum } from '../format'
import styles from './MetricChart.module.css'

export interface ChartDatum {
  key: string
  label: string
  value: number
  secondaryValue?: number
  tooltip?: string
  tone?: 'primary' | 'success' | 'warn' | 'danger'
}

interface MetricChartProps {
  title: string
  caption: string
  data: ChartDatum[]
  layout?: 'vertical' | 'horizontal'
  valueFormatter?: (value: number) => string
  primaryLabel?: string
  secondaryLabel?: string
  tone?: 'primary' | 'success' | 'warn' | 'danger'
  maxValue?: number
  emptyText?: string
}

const SVG_W = 860
const SVG_H = 236
const PAD_L = 72
const PAD_R = 16
const PAD_T = 16
const PAD_B = 34
const PLOT_W = SVG_W - PAD_L - PAD_R
const PLOT_H = SVG_H - PAD_T - PAD_B

export function MetricChart({
  title,
  caption,
  data,
  layout = 'vertical',
  valueFormatter = fmtNum,
  primaryLabel,
  secondaryLabel,
  tone = 'primary',
  maxValue,
  emptyText = 'Belum ada data di rentang ini.',
}: MetricChartProps) {
  const uid = useId().replace(/:/g, '')
  const [activeKey, setActiveKey] = useState<string | null>(null)
  const hasSecondary = data.some((d) => d.secondaryValue !== undefined)
  const rawMax = Math.max(1, ...data.map((d) => Math.max(d.value, d.secondaryValue ?? 0)))
  const max = maxValue ?? rawMax
  const activeItem = data.find((d) => d.key === activeKey) ?? null

  const readoutText = activeItem
    ? (activeItem.tooltip ??
      (hasSecondary && activeItem.secondaryValue !== undefined
        ? `${activeItem.label}: ${primaryLabel ?? 'Utama'} ${valueFormatter(activeItem.value)} · ${secondaryLabel ?? 'Kedua'} ${valueFormatter(activeItem.secondaryValue)}`
        : `${activeItem.label}: ${valueFormatter(activeItem.value)}`))
    : caption

  if (data.length === 0) {
    return (
      <section className={styles.panel} aria-label={title}>
        <div className={styles.head}>
          <h2 className={styles.title}>{title}</h2>
        </div>
        <p className={styles.empty}>{emptyText}</p>
      </section>
    )
  }

  if (layout === 'horizontal') {
    return (
      <section className={styles.panel} aria-label={title}>
        <div className={styles.head}>
          <h2 className={styles.title}>{title}</h2>
          <span className={styles.readout}>{caption}</span>
        </div>
        <div className={styles.horizList}>
          {data.map((item) => {
            const pct = Math.max(0, Math.min(100, (item.value / max) * 100))
            const barTone = item.tone ?? tone
            return (
              <div key={item.key} className={styles.horizRow} title={item.tooltip ?? item.label}>
                <span className={styles.horizLabel}>{item.label}</span>
                <span className={styles.horizTrack} aria-hidden="true">
                  <span
                    className={cx(
                      styles.horizFill,
                      barTone === 'success' && styles.horizFillSuccess,
                      barTone === 'warn' && styles.horizFillWarn,
                      barTone === 'danger' && styles.horizFillDanger,
                    )}
                    style={{ width: `${item.value === 0 ? 0 : Math.max(3, pct)}%` }}
                  />
                </span>
                <span className={styles.horizVal}>{valueFormatter(item.value)}</span>
              </div>
            )
          })}
        </div>
      </section>
    )
  }

  const slotW = PLOT_W / data.length
  const barGap = data.length > 40 ? 2 : data.length > 16 ? 4 : 10
  const barW = Math.max(3, hasSecondary ? (slotW - barGap) / 2 : slotW - barGap)
  const labelStep = Math.max(1, Math.ceil(data.length / 7))
  const yTicks = [0, 0.5, 1]

  function fillUrl(barTone: 'primary' | 'success' | 'warn' | 'danger') {
    return `url(#${uid}-${barTone})`
  }

  return (
    <figure className={styles.panel}>
      <div className={styles.head}>
        <h2 className={styles.title}>{title}</h2>
        <span
          className={cx(
            styles.readout,
            activeItem && styles.readoutActive,
            hasSecondary && !activeItem && styles.readoutMobileHide,
          )}
        >
          {readoutText}
        </span>
      </div>

      {hasSecondary && primaryLabel && secondaryLabel && (
        <div className={styles.legend}>
          <span className={styles.legendChip}>
            <span className={styles.dot} aria-hidden="true" />
            {primaryLabel}
          </span>
          <span className={styles.legendChip}>
            <span className={cx(styles.dot, styles.dotSuccess)} aria-hidden="true" />
            {secondaryLabel}
          </span>
        </div>
      )}

      <div className={styles.svgWrap}>
        <svg
          className={styles.svg}
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          role="img"
          aria-label={title}
          onMouseLeave={() => setActiveKey(null)}
        >
          <defs>
            <linearGradient id={`${uid}-primary`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-primary-light)" />
              <stop offset="100%" stopColor="var(--color-primary)" />
            </linearGradient>
            <linearGradient id={`${uid}-success`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-success-light)" />
              <stop offset="100%" stopColor="var(--color-success)" />
            </linearGradient>
            <linearGradient id={`${uid}-warn`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-done-light)" />
              <stop offset="100%" stopColor="var(--color-done)" />
            </linearGradient>
            <linearGradient id={`${uid}-danger`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-error-light)" />
              <stop offset="100%" stopColor="var(--color-error)" />
            </linearGradient>
          </defs>

          {yTicks.map((ratio) => {
            const y = PAD_T + PLOT_H * (1 - ratio)
            const tickVal = Math.round(max * ratio)
            return (
              <g key={ratio}>
                <line
                  className={ratio === 0 ? styles.baseLine : styles.gridLine}
                  x1={PAD_L}
                  y1={y}
                  x2={SVG_W - PAD_R}
                  y2={y}
                />
                <text className={styles.axisLabel} x={PAD_L - 10} y={y + 4} textAnchor="end">
                  {valueFormatter(tickVal)}
                </text>
              </g>
            )
          })}

          {data.map((item, idx) => {
            const slotX = PAD_L + idx * slotW
            const x0 = slotX + barGap / 2
            const h1 = item.value <= 0 ? 3 : Math.max(4, (item.value / max) * PLOT_H)
            const y1 = PAD_T + PLOT_H - h1
            const isActive = activeKey === item.key
            const dimmed = activeKey !== null && !isActive
            const barTone = item.tone ?? tone
            const h2 =
              item.secondaryValue !== undefined
                ? item.secondaryValue <= 0
                  ? 3
                  : Math.max(4, (item.secondaryValue / max) * PLOT_H)
                : 0
            const y2 = PAD_T + PLOT_H - h2
            const lastIdx = data.length - 1
            const showLabel =
              idx === lastIdx ||
              (idx % labelStep === 0 && lastIdx - idx >= Math.max(2, Math.ceil(labelStep * 0.65)))

            return (
              <g
                key={item.key}
                onMouseEnter={() => setActiveKey(item.key)}
                onClick={() => setActiveKey((prev) => (prev === item.key ? null : item.key))}
                onFocus={() => setActiveKey(item.key)}
                onBlur={() => setActiveKey(null)}
                tabIndex={0}
                aria-label={item.tooltip ?? `${item.label}: ${valueFormatter(item.value)}`}
              >
                {isActive && (
                  <rect
                    x={slotX + 1}
                    y={PAD_T - 4}
                    width={Math.max(4, slotW - 2)}
                    height={PLOT_H + 6}
                    rx={6}
                    className={styles.hoverBand}
                  />
                )}
                <rect
                  x={x0}
                  y={y1}
                  width={Math.max(2, barW - (hasSecondary ? 1 : 0))}
                  height={h1}
                  rx={Math.min(6, barW / 2)}
                  fill={item.value === 0 ? undefined : fillUrl(barTone)}
                  className={cx(
                    styles.bar,
                    item.value === 0 && styles.barZero,
                    dimmed && styles.barMuted,
                  )}
                />
                {hasSecondary && item.secondaryValue !== undefined && (
                  <rect
                    x={x0 + barW}
                    y={y2}
                    width={Math.max(2, barW - 1)}
                    height={h2}
                    rx={Math.min(6, barW / 2)}
                    fill={item.secondaryValue === 0 ? undefined : fillUrl('success')}
                    className={cx(
                      styles.bar,
                      item.secondaryValue === 0 && styles.barZero,
                      dimmed && styles.barMuted,
                    )}
                  />
                )}
                {showLabel && (
                  <text
                    className={cx(styles.axisLabel, isActive && styles.axisLabelActive)}
                    x={slotX + slotW / 2}
                    y={SVG_H - 10}
                    textAnchor="middle"
                  >
                    {item.label}
                  </text>
                )}
              </g>
            )
          })}
        </svg>
      </div>

      <table className="sr-only">
        <caption>{caption}</caption>
        <tbody>
          {data.map((item) => (
            <tr key={item.key}>
              <td>{item.label}</td>
              <td>{valueFormatter(item.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}

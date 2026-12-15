import { useState } from 'react'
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
  caption?: string
  data: ChartDatum[]
  layout?: 'vertical' | 'horizontal'
  valueFormatter?: (value: number) => string
  primaryLabel?: string
  secondaryLabel?: string
  tone?: 'primary' | 'success' | 'warn' | 'danger'
  maxValue?: number
  emptyText?: string
}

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
          {caption && <span className={styles.readout}>{caption}</span>}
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

  const midVal = Math.round(max * 0.5)
  const firstLabel = data[0]?.label ?? ''
  const midLabel = data[Math.floor((data.length - 1) / 2)]?.label ?? ''
  const lastLabel = data[data.length - 1]?.label ?? ''

  return (
    <figure className={styles.panel}>
      <div className={styles.head}>
        <h2 className={styles.title}>{title}</h2>
        {readoutText && (
          <span
            className={cx(
              styles.readout,
              activeItem && styles.readoutActive,
              hasSecondary && !activeItem && styles.readoutMobileHide,
            )}
          >
            {readoutText}
          </span>
        )}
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

      <div
        className={styles.chartBody}
        role="img"
        aria-label={title}
        onMouseLeave={() => setActiveKey(null)}
      >
        <div className={styles.yAxis} aria-hidden="true">
          <span>{valueFormatter(max)}</span>
          <span>{valueFormatter(midVal)}</span>
          <span>{valueFormatter(0)}</span>
        </div>

        <div className={styles.plotCol}>
          <div className={styles.plotArea}>
            <div className={styles.gridLines} aria-hidden="true">
              <span className={styles.gridLine} />
              <span className={styles.gridLine} />
              <span className={styles.baseLine} />
            </div>

            <div
              className={cx(
                styles.bars,
                data.length > 45 ? styles.barsUltraDense : data.length > 20 && styles.barsDense,
              )}
            >
              {data.map((item) => {
                const h1 = item.value <= 0 ? 0 : Math.max(4, (item.value / max) * 100)
                const h2 =
                  item.secondaryValue !== undefined
                    ? item.secondaryValue <= 0
                      ? 0
                      : Math.max(4, (item.secondaryValue / max) * 100)
                    : null
                const isActive = activeKey === item.key
                const dimmed = activeKey !== null && !isActive
                const barTone = item.tone ?? tone

                return (
                  <button
                    key={item.key}
                    type="button"
                    className={cx(styles.barSlot, isActive && styles.barSlotActive)}
                    onPointerEnter={(event) => {
                      if (event.pointerType === 'mouse') setActiveKey(item.key)
                    }}
                    onFocus={() => setActiveKey(item.key)}
                    onBlur={() => setActiveKey(null)}
                    onClick={() => setActiveKey(item.key)}
                    aria-label={item.tooltip ?? `${item.label}: ${valueFormatter(item.value)}`}
                  >
                    <span
                      className={cx(
                        styles.bar,
                        barTone === 'success' && styles.barSuccess,
                        barTone === 'warn' && styles.barWarn,
                        barTone === 'danger' && styles.barDanger,
                        item.value === 0 && styles.barZero,
                        dimmed && styles.barMuted,
                      )}
                      style={{ height: item.value === 0 ? '3px' : `${h1}%` }}
                    />
                    {h2 !== null && (
                      <span
                        className={cx(
                          styles.bar,
                          styles.barSuccess,
                          item.secondaryValue === 0 && styles.barZero,
                          dimmed && styles.barMuted,
                        )}
                        style={{ height: item.secondaryValue === 0 ? '3px' : `${h2}%` }}
                      />
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          <div className={styles.xAxis} aria-hidden="true">
            <span>{firstLabel}</span>
            {data.length >= 3 && <span>{midLabel}</span>}
            {data.length >= 2 && <span>{lastLabel}</span>}
          </div>
        </div>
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

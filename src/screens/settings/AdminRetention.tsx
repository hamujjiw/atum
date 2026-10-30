import { useState } from 'react'
import { Button } from '@/components/ui'
import { authService } from '@/services'
import type { RetentionReport } from '@/services/types'
import { t } from '@/strings'
import styles from './Settings.module.css'

const percent = (returned: number, eligible: number) =>
  eligible === 0 ? '–' : `${Math.round((returned / eligible) * 100)}%`

/** Angka retensi agregat dari server; hanya admin yang bisa memuatnya. */
export function AdminRetention() {
  const [state, setState] = useState<
    { status: 'idle' | 'loading' | 'unavailable' } | { status: 'ready'; report: RetentionReport }
  >({ status: 'idle' })

  async function load() {
    setState({ status: 'loading' })
    const report = await authService.adminReport().catch(() => null)
    setState(report ? { status: 'ready', report } : { status: 'unavailable' })
  }

  const report = state.status === 'ready' ? state.report : null
  const rows = report
    ? (['d1', 'd7', 'd30'] as const).map((key) => ({
        key,
        label: t.settings.retention[key],
        ...report.retention[key],
      }))
    : []

  return (
    <>
      <h3 className={styles.adminTitle}>{t.settings.retention.title}</h3>
      <Button variant="secondary" loading={state.status === 'loading'} onClick={load}>
        {t.settings.retention.load}
      </Button>
      {state.status === 'unavailable' && (
        <span role="status">{t.settings.retention.unavailable}</span>
      )}
      {report && (
        <div className={styles.retention}>
          <table>
            <caption>{t.settings.retention.caption(report.accounts)}</caption>
            <thead>
              <tr>
                <th scope="col">{t.settings.retention.day}</th>
                <th scope="col">{t.settings.retention.returned}</th>
                <th scope="col">{t.settings.retention.rate}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key}>
                  <th scope="row">{row.label}</th>
                  <td>
                    {row.returned} / {row.eligible}
                  </td>
                  <td>{percent(row.returned, row.eligible)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>{t.settings.retention.active(report.dau, report.wau, report.mau)}</p>
          <p>{t.settings.retention.stopped(report.stopped)}</p>
          {report.stoppedAt.length > 0 && (
            <ul>
              {report.stoppedAt.map((item) => (
                <li key={item.lesson}>
                  <span>{item.lesson}</span> <b>{item.count}</b>
                </li>
              ))}
            </ul>
          )}
          <p>{t.settings.retention.note}</p>
        </div>
      )}
    </>
  )
}

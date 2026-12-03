import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import page from '@/components/app/Page.module.css'
import { Button, IconButton } from '@/components/ui'
import { reportService } from '@/services'
import type { FeedbackItem } from '@/services/types'
import { t } from '@/strings'
import styles from './AdminFeedback.module.css'

const PAGE_SIZE = 50

const wibFormat = new Intl.DateTimeFormat('id-ID', {
  timeZone: 'Asia/Jakarta',
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

function formatWib(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return `${wibFormat.format(date)} WIB`
}

/** Daftar saran & kritik terbaru untuk admin, 50 per halaman. */
export function AdminFeedback() {
  const navigate = useNavigate()
  const [pageIndex, setPageIndex] = useState(0)
  const [state, setState] = useState<
    | { status: 'loading' }
    | { status: 'error' }
    | { status: 'ready'; items: FeedbackItem[]; hasMore: boolean }
  >({ status: 'loading' })

  useEffect(() => {
    let active = true
    void reportService.listFeedback(pageIndex, PAGE_SIZE).then((result) => {
      if (!active) return
      if (!result) setState({ status: 'error' })
      else setState({ status: 'ready', items: result.items, hasMore: result.hasMore })
    })
    return () => {
      active = false
    }
  }, [pageIndex])

  return (
    <div className={styles.screen}>
      <header className={page.topBar}>
        <IconButton
          icon="chevronLeft"
          label={t.common.back}
          onClick={() => navigate('/pengaturan')}
        />
        <h1 className={page.topTitle}>{t.settings.adminFeedbackTitle}</h1>
        <span aria-hidden="true" />
      </header>

      <main className={styles.body}>
        {state.status === 'loading' && (
          <p className={page.muted} role="status">
            {t.common.loading}
          </p>
        )}

        {state.status === 'error' && (
          <p className={page.muted} role="alert">
            {t.settings.adminFeedbackError}
          </p>
        )}

        {state.status === 'ready' && state.items.length === 0 && (
          <p className={page.muted}>{t.settings.adminFeedbackEmpty}</p>
        )}

        {state.status === 'ready' && state.items.length > 0 && (
          <>
            <ul className={styles.list}>
              {state.items.map((item) => (
                <li key={item.id} className={styles.item}>
                  <div className={styles.meta}>
                    <time dateTime={item.createdAt}>{formatWib(item.createdAt)}</time>
                    <span className={styles.chip}>{item.locale.toUpperCase()}</span>
                    <span className={styles.chip}>
                      {item.hasAccount
                        ? t.settings.adminFeedbackAccount
                        : t.settings.adminFeedbackGuest}
                    </span>
                    {item.appVersion && <span className={styles.chip}>v{item.appVersion}</span>}
                  </div>
                  <p className={styles.note}>{item.note}</p>
                </li>
              ))}
            </ul>

            {(pageIndex > 0 || state.hasMore) && (
              <nav className={styles.pager} aria-label={t.settings.adminFeedbackPager}>
                <Button
                  variant="secondary"
                  disabled={pageIndex === 0}
                  onClick={() => {
                    setState({ status: 'loading' })
                    setPageIndex((current) => Math.max(0, current - 1))
                  }}
                >
                  {t.settings.adminFeedbackPrev}
                </Button>
                <span className={page.small}>{t.settings.adminFeedbackPage(pageIndex + 1)}</span>
                <Button
                  variant="secondary"
                  disabled={!state.hasMore}
                  onClick={() => {
                    setState({ status: 'loading' })
                    setPageIndex((current) => current + 1)
                  }}
                >
                  {t.settings.adminFeedbackNext}
                </Button>
              </nav>
            )}
          </>
        )}
      </main>
    </div>
  )
}

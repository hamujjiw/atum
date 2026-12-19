import { cx } from '@/lib/cx'
import styles from '../AdminSection.module.css'

const SAFE_CODE_RE = /^[A-Z0-9_-]{3,16}$/

function describeErrorHint(
  code: string | null | undefined,
  message: string | null | undefined,
): string | null {
  const normCode = (code ?? '').trim().toUpperCase()
  const normMsg = (message ?? '').trim()

  if (normCode === '57014' || /statement timeout|canceling statement/i.test(normMsg)) {
    return 'Server butuh waktu terlalu lama. Coba muat ulang atau pilih rentang hari lebih pendek.'
  }
  if (
    normCode === '42501' ||
    normCode === 'PGRST301' ||
    normCode === 'PGRST303' ||
    /not authorized|jwt/i.test(normMsg)
  ) {
    return 'Sesi admin tidak berlaku atau kedaluwarsa. Muat ulang halaman atau masuk kembali.'
  }
  if (/failed to fetch|networkerror|load failed|network request failed/i.test(normMsg)) {
    return 'Koneksi ke server terganggu. Periksa jaringan lalu coba lagi.'
  }
  return null
}

function safeErrorCode(code: string | null | undefined): string | null {
  const norm = (code ?? '').trim().toUpperCase()
  return SAFE_CODE_RE.test(norm) ? norm : null
}

export interface AdminErrorBannerProps {
  title: string
  errorCode?: string | null
  errorMessage?: string | null
  retrying?: boolean
  onRetry: () => void
}

export function AdminErrorBanner({
  title,
  errorCode,
  errorMessage,
  retrying = false,
  onRetry,
}: AdminErrorBannerProps) {
  const hint = describeErrorHint(errorCode, errorMessage)
  const code = safeErrorCode(errorCode)

  return (
    <div className={cx(styles.state, styles.error, styles.errorRow)} role="alert">
      <div className={styles.errorBody}>
        <p className={styles.errorTitle}>{title}</p>
        {(hint || code) && (
          <p className={styles.errorHint}>
            {hint}
            {hint && code ? ' ' : ''}
            {code ? `(Kode: ${code})` : ''}
          </p>
        )}
      </div>
      <button type="button" className={styles.retryBtn} onClick={onRetry} disabled={retrying}>
        {retrying ? 'Memuat...' : 'Coba lagi'}
      </button>
    </div>
  )
}

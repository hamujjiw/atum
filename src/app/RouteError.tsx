import { Component, type ReactNode } from 'react'
import { isRouteErrorResponse, useRouteError } from 'react-router'
import styles from './RouteError.module.css'

const CHUNK_ERROR_RE =
  /dynamically imported module|importing a module script|unable to preload css|failed to fetch|loading chunk|loading css chunk|preloaderror|chunkloaderror/i

function errorMessage(error: unknown): string {
  if (typeof error === 'string') return error
  if (error instanceof Error) return error.message
  if (error && typeof error === 'object' && 'message' in error) {
    const message = (error as { message?: unknown }).message
    return typeof message === 'string' ? message : ''
  }
  return ''
}

function isLoadError(error: unknown): boolean {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return true
  if (isRouteErrorResponse(error)) return error.status === 404 || error.status >= 500
  const message = errorMessage(error)
  if (CHUNK_ERROR_RE.test(message)) return true
  return error instanceof TypeError && /fetch|module|import/i.test(message)
}

function ErrorView({ error }: { error: unknown }) {
  const en = typeof document !== 'undefined' && document.documentElement.lang === 'en'
  const offline = typeof navigator !== 'undefined' && navigator.onLine === false
  const load = isLoadError(error)

  const title = load
    ? en
      ? 'Could not load this page'
      : 'Halaman gagal dimuat'
    : en
      ? 'Something went wrong'
      : 'Ada kendala tak terduga'
  const body = load
    ? offline
      ? en
        ? 'Check your internet connection, then reload the page.'
        : 'Periksa koneksi internetmu, lalu muat ulang halaman.'
      : en
        ? 'A newer version of atum may be ready. Reload to continue.'
        : 'Versi baru atum mungkin sudah siap. Muat ulang untuk lanjut.'
    : en
      ? 'Please reload the page or head back home.'
      : 'Coba muat ulang halaman atau kembali ke beranda.'

  return (
    <main className={styles.screen} role="alert">
      <div className={styles.card}>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.body}>{body}</p>
        <div className={styles.actions}>
          <button type="button" className={styles.primary} onClick={() => window.location.reload()}>
            {en ? 'Reload' : 'Muat ulang'}
          </button>
          <button
            type="button"
            className={styles.secondary}
            onClick={() => window.location.assign('/')}
          >
            {en ? 'Back to home' : 'Kembali ke beranda'}
          </button>
        </div>
      </div>
    </main>
  )
}

/** Layar pemulihan rute saat potongan kode gagal dimuat (deploy baru/offline) atau terjadi error render. */
export function RouteError() {
  const error = useRouteError()
  return <ErrorView error={error} />
}

interface BoundaryState {
  hasError: boolean
  error: unknown
}

/** Penangkap error tingkat atas di luar router agar layar tidak pernah kosong total. */
export class AppErrorBoundary extends Component<{ children: ReactNode }, BoundaryState> {
  state: BoundaryState = { hasError: false, error: null }

  static getDerivedStateFromError(error: unknown): BoundaryState {
    return { hasError: true, error }
  }

  render() {
    if (this.state.hasError) return <ErrorView error={this.state.error} />
    return this.props.children
  }
}

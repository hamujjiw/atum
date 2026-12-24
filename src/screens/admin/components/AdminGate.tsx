import { useRef, useState, type FormEvent } from 'react'
import { HumanCheck } from '@/components/app/HumanCheck'
import { Button } from '@/components/ui/Button'
import { AdminLogo } from './AdminLogo'
import { cx } from '@/lib/cx'
import { adminDashboardService, type AdminSessionState } from '@/services/adminDashboard'
import type { HumanCheckHandle } from '@/services/humanCheck'
import styles from './AdminGate.module.css'

export function AdminGate({
  session,
}: {
  session: Exclude<AdminSessionState, { status: 'admin' }>
}) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const check = useRef<HumanCheckHandle>(null)

  if (session.status === 'loading') {
    return (
      <main className={cx('mizutama', styles.page)}>
        <div className={styles.card}>
          <div className={styles.head}>
            <AdminLogo variant="icon" size="lg" />
            <AdminLogo size="sm" />
            <p className={styles.lead} role="status">
              Memeriksa akses admin...
            </p>
          </div>
        </div>
      </main>
    )
  }

  if (session.status === 'forbidden') {
    return (
      <main className={cx('mizutama', styles.page)}>
        <section className={styles.card} aria-labelledby="admin-forbidden-title">
          <div className={styles.head}>
            <AdminLogo variant="icon" size="lg" />
            <AdminLogo size="sm" />
            <h1 id="admin-forbidden-title" className={styles.title}>
              Akses khusus admin
            </h1>
            <p className={styles.lead}>
              Akun {session.maskedEmail} tidak terdaftar sebagai admin atum.
            </p>
          </div>
          <Button variant="secondary" block onClick={() => void adminDashboardService.signOut()}>
            Keluar
          </Button>
        </section>
      </main>
    )
  }

  async function handleGoogle() {
    setBusy(true)
    setError(null)
    const res = await adminDashboardService.signInWithGoogle()
    if (!res.ok) setError(res.error ?? 'Gagal masuk dengan Google.')
    setBusy(false)
  }

  async function handleEmail(event: FormEvent) {
    event.preventDefault()
    if (!email.trim() || !password) return
    setBusy(true)
    setError(null)
    const res = await adminDashboardService.signInWithEmail(
      email.trim(),
      password,
      await check.current?.take(),
    )
    if (!res.ok) setError(res.error ?? 'Email atau kata sandi salah.')
    setBusy(false)
  }

  return (
    <main className={cx('mizutama', styles.page)}>
      <section className={styles.card} aria-labelledby="admin-login-title">
        <div className={styles.head}>
          <AdminLogo variant="icon" size="lg" />
          <div className={styles.brandRow}>
            <AdminLogo size="sm" />
            <span className={styles.badge}>Admin</span>
          </div>
          <h1 id="admin-login-title" className={styles.title}>
            Dashboard atum
          </h1>
          <p className={styles.lead}>Masuk dengan akun admin atum.</p>
        </div>

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        <Button block loading={busy} onClick={() => void handleGoogle()}>
          Masuk dengan Google
        </Button>

        <div className={styles.divider}>atau email</div>

        <form className={styles.form} onSubmit={(event) => void handleEmail(event)}>
          <label className={styles.field}>
            <span className={styles.label}>Email</span>
            <input
              type="email"
              className={styles.input}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </label>
          <label className={styles.field}>
            <span className={styles.label}>Kata sandi</span>
            <input
              type="password"
              className={styles.input}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </label>
          <div>
            <HumanCheck ref={check} locale="id" />
            <Button type="submit" variant="secondary" block loading={busy}>
              Masuk
            </Button>
          </div>
        </form>
      </section>
    </main>
  )
}

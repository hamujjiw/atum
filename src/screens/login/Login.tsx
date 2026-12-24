import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import { CatPile } from '@/components/app/CatPile'
import { HumanCheck } from '@/components/app/HumanCheck'
import { SeasonalBackdrop } from '@/components/app/SeasonalBackdrop'
import { useSceneNight } from '@/hooks/useSceneNight'
import { Segmented } from '@/components/app/Segmented'
import { Button, Cat, Icon, IconButton, Logo } from '@/components/ui'
import { afterSignInPath } from '@/domain/returnPath'
import { useAppState } from '@/hooks/useAppState'
import { cx } from '@/lib/cx'
import { authService, localeService, type AuthError } from '@/services'
import type { HumanCheckHandle } from '@/services/humanCheck'
import { t } from '@/strings'
import styles from './Login.module.css'

type Mode = 'daftar' | 'masuk'
type EmailBrake = 'quota' | 'failed'
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function isInAppBrowser(): boolean {
  if (typeof navigator === 'undefined') return false
  return /TikTok|BytedanceWebview|musical_ly|Instagram|FBAN|FBAV|FB_IAB|Line\/|WhatsApp|Barcelona|MicroMessenger|Snapchat/i.test(
    navigator.userAgent,
  )
}

function Field({
  label,
  error,
  children,
  id,
  hint,
}: {
  label: string
  error?: string
  children: React.ReactNode
  id: string
  hint?: string
}) {
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {children}
      {error ? (
        <span id={`${id}-error`} className={styles.error} role="alert">
          <Icon name="alert" size={16} />
          {error}
        </span>
      ) : (
        hint && <span className={styles.hint}>{hint}</span>
      )}
    </div>
  )
}

export function Login() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [mode, setMode] = useState<Mode>(params.get('mode') === 'masuk' ? 'masuk' : 'daftar')
  const returnTo = params.get('dari') ?? '/belajar'
  const night = useSceneNight()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [errors, setErrors] = useState<Partial<Record<'name' | 'email' | 'password', string>>>({})
  const [busy, setBusy] = useState<'google' | 'apple' | 'form' | null>(null)
  const [failed, setFailed] = useState<AuthError | null>(null)
  const [sent, setSent] = useState<string | null>(null)
  /** Form daftar email dilipat dulu agar tombol Google jadi fokus utama; mode Masuk selalu terbuka. */
  const [emailOpen, setEmailOpen] = useState(false)
  const [brake, setBrake] = useState<EmailBrake | null>(null)
  /** Mode lupa kata sandi: hanya kolom email dan tombol kirim tautan. */
  const [resetting, setResetting] = useState(params.get('mode') === 'lupa')
  const [resetSent, setResetSent] = useState<string | null>(null)
  const ids = { name: useId(), email: useId(), password: useId() }
  const check = useRef<HumanCheckHandle>(null)
  const inApp = useMemo(() => isInAppBrowser(), [])

  const [signedIn, setSignedIn] = useState(false)
  const { auth, user } = useAppState()
  const done = () => setSignedIn(true)
  const showMobileBrand = !sent && !failed && mode === 'daftar' && !emailOpen && brake === null

  useEffect(() => {
    if (!authService.cloud) return
    let active = true
    void authService.emailSignupOpen().then((open) => {
      if (active && !open) {
        setBrake((current) => current ?? 'quota')
        setEmailOpen(false)
      }
    })
    return () => {
      active = false
    }
  }, [])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const next: typeof errors = {}
    if (mode === 'daftar' && !name.trim()) next.name = t.login.errors.name
    if (!EMAIL.test(email.trim())) next.email = t.login.errors.email
    if (password.length < 8) next.password = t.login.errors.password
    setErrors(next)
    if (Object.keys(next).length > 0) return
    setBusy('form')
    setFailed(null)
    if (mode === 'daftar' && authService.cloud) {
      const open = await authService.emailSignupOpen()
      if (!open) {
        setBusy(null)
        setBrake('quota')
        setEmailOpen(false)
        return
      }
    }
    const captcha = await check.current?.take()
    const result =
      mode === 'daftar'
        ? await authService.signUpWithEmail(name.trim(), email.trim(), password, returnTo, captcha)
        : await authService.signInWithEmail(email.trim(), password, captcha)
    setBusy(null)
    if (result.status === 'ok') done()
    else if (result.status === 'confirmEmail') setSent(email.trim())
    else if (
      mode === 'daftar' &&
      (result.error === 'emailUnavailable' || result.error === 'rateLimited')
    ) {
      setBrake('failed')
      setEmailOpen(false)
    } else setFailed(result.error)
  }

  const requestReset = async (event: FormEvent) => {
    event.preventDefault()
    if (!EMAIL.test(email.trim())) {
      setErrors({ email: t.login.errors.email })
      return
    }
    setErrors({})
    setBusy('form')
    setFailed(null)
    const result = await authService.requestPasswordReset(email.trim(), await check.current?.take())
    setBusy(null)
    if (result.status === 'error') setFailed(result.error)
    else setResetSent(email.trim())
  }

  const leaveReset = () => {
    setResetting(false)
    setResetSent(null)
    setFailed(null)
    setErrors({})
    setMode('masuk')
  }

  const resetView = (
    <>
      <div className={styles.head}>
        <h1 className={styles.title}>{t.login.reset.title}</h1>
        <p className={styles.muted}>{t.login.reset.body}</p>
      </div>
      {failed && (
        <p className={styles.failed} role="alert">
          <Icon name="alert" size={20} />
          {t.login.failed[failed]}
        </p>
      )}
      {resetSent ? (
        <section className={styles.sent} aria-live="polite">
          <Icon name="mail" size={32} className={styles.sentIcon} />
          <h2 className={styles.sentTitle}>{t.login.reset.sentTitle}</h2>
          <p className={styles.muted}>{t.login.reset.sentBody(resetSent)}</p>
          <Button variant="ghost" onClick={leaveReset}>
            {t.login.reset.back}
          </Button>
        </section>
      ) : (
        <form className={styles.form} onSubmit={requestReset} noValidate>
          <Field label={t.login.email} id={ids.email} error={errors.email}>
            <input
              id={ids.email}
              className={styles.input}
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? `${ids.email}-error` : undefined}
              onChange={(event) => setEmail(event.target.value)}
            />
          </Field>
          <div>
            <HumanCheck ref={check} locale={localeService.locale} />
            <Button type="submit" block loading={busy === 'form'}>
              {t.login.reset.submit}
            </Button>
          </div>
          <Button variant="ghost" block onClick={leaveReset}>
            {t.login.reset.back}
          </Button>
        </form>
      )}
    </>
  )

  // Akun baru belum punya onboarding; halaman awal yang memilih tujuannya.
  if (signedIn)
    return <Navigate to={afterSignInPath(params.get('dari'), !!user?.onboarding)} replace />

  return (
    <main className={styles.screen}>
      <aside className={styles.side}>
        <SeasonalBackdrop />
        <Logo size="lg" tone={night ? 'white' : 'brand'} className={styles.sideLogo} />
        <CatPile label={t.welcome.catAlt} />
      </aside>
      <div className={styles.column}>
        <div className={styles.top}>
          <IconButton icon="chevronLeft" label={t.login.back} onClick={() => navigate(-1)} />
        </div>
        <div className={styles.body}>
          {resetting ? (
            resetView
          ) : (
            <>
              {showMobileBrand && (
                <div className={styles.mobileBrand} aria-hidden="true">
                  <span className={styles.mobileMedallion}>
                    <Cat
                      mascot="atum"
                      face
                      animated={false}
                      size="72%"
                      label=""
                      className={styles.mobileCat}
                    />
                  </span>
                  <Logo size="sm" className={styles.mobileLogo} />
                </div>
              )}
              <div className={styles.head}>
                <h1 className={styles.title}>{t.login.title}</h1>
                <p className={styles.muted}>{t.login.subtitle}</p>
              </div>
              {failed && (
                <p className={styles.failed} role="alert">
                  <Icon name="alert" size={20} />
                  {t.login.failed[failed]}
                </p>
              )}
              {sent ? (
                <section className={styles.sent} aria-live="polite">
                  <Icon name="mail" size={32} className={styles.sentIcon} />
                  <h2 className={styles.sentTitle}>{t.login.sentTitle}</h2>
                  <p className={styles.muted}>{t.login.sentBody(sent)}</p>
                  <p className={styles.sentHint}>{t.login.sentHint}</p>
                  <Button
                    block
                    variant="secondary"
                    onClick={() => {
                      setMode('masuk')
                      setSent(null)
                    }}
                  >
                    {t.login.sentSignIn}
                  </Button>
                  <Button variant="ghost" onClick={() => setSent(null)}>
                    {t.login.sentBack}
                  </Button>
                </section>
              ) : (
                <>
                  <Segmented
                    label={t.login.title}
                    value={mode}
                    options={[
                      { value: 'daftar', label: t.login.tabs.daftar },
                      { value: 'masuk', label: t.login.tabs.masuk },
                    ]}
                    onChange={(value) => {
                      setMode(value)
                      setErrors({})
                      setFailed(null)
                    }}
                  />
                  <div className={styles.googleGroup}>
                    <Button
                      block
                      variant="primary"
                      loading={busy === 'google'}
                      disabled={busy !== null && busy !== 'google'}
                      icon={
                        <span
                          className={cx(styles.googleMark, styles.googleMarkPrimary)}
                          aria-hidden="true"
                        >
                          {/* Warna merek resmi Google tidak memakai token tema. */}
                          <svg
                            viewBox="0 0 24 24"
                            width="16"
                            height="16"
                            className={styles.googleIcon}
                            aria-hidden="true"
                          >
                            <path
                              fill="#4285F4"
                              d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"
                            />
                            <path
                              fill="#34A853"
                              d="M12 24c3.24 0 5.96-1.07 7.94-2.9l-3.87-3a7.17 7.17 0 0 1-10.67-3.77H1.4v3.09A12 12 0 0 0 12 24z"
                            />
                            <path
                              fill="#FBBC05"
                              d="M5.4 14.33a7.21 7.21 0 0 1 0-4.66V6.58H1.4a12 12 0 0 0 0 10.84l4-3.09z"
                            />
                            <path
                              fill="#EA4335"
                              d="M12 4.75c1.76 0 3.35.61 4.6 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.4 6.58l4 3.09A7.16 7.16 0 0 1 12 4.75z"
                            />
                          </svg>
                        </span>
                      }
                      onClick={async () => {
                        setBusy('google')
                        setFailed(null)
                        const result = await authService.signInWithGoogle(returnTo)
                        // Di web dengan akun server, halaman sedang pindah ke Google.
                        if (result.status === 'ok' && result.redirecting) return
                        setBusy(null)
                        if (result.status === 'error') setFailed(result.error)
                        else done()
                      }}
                    >
                      {mode === 'daftar' ? t.login.googleDaftar : t.login.googleMasuk}
                    </Button>
                    {import.meta.env.MODE === 'mobile' &&
                      authService.appleSignInReady &&
                      authService.signInWithApple && (
                        <Button
                          block
                          variant="secondary"
                          loading={busy === 'apple'}
                          disabled={busy !== null && busy !== 'apple'}
                          onClick={async () => {
                            setBusy('apple')
                            setFailed(null)
                            const result = await authService.signInWithApple!()
                            setBusy(null)
                            if (result.status === 'error') setFailed(result.error)
                            else if (result.status === 'ok') done()
                          }}
                        >
                          {mode === 'daftar' ? t.login.appleDaftar : t.login.appleMasuk}
                        </Button>
                      )}
                    {mode === 'daftar' && (
                      <p className={styles.googleHint}>{t.login.googleHintDaftar}</p>
                    )}
                    {inApp && <p className={styles.inAppHint}>{t.login.inAppGoogleHint}</p>}
                  </div>
                  <div className={styles.divider}>
                    <span>{t.common.or}</span>
                  </div>
                  {mode === 'daftar' && brake !== null ? (
                    <>
                      <section
                        className={cx(styles.brake, brake === 'failed' && styles.brakeError)}
                        role={brake === 'failed' ? 'alert' : 'status'}
                      >
                        <Icon name={brake === 'failed' ? 'alert' : 'mail'} size={20} />
                        <div className={styles.brakeText}>
                          <p className={styles.brakeTitle}>
                            {brake === 'failed' ? t.login.emailSendFailed : t.login.emailFull}
                          </p>
                          {brake === 'quota' && (
                            <p className={styles.brakeSub}>{t.login.emailFullReset}</p>
                          )}
                        </div>
                      </section>
                      {auth.status === 'signedOut' && (
                        <button
                          type="button"
                          className={styles.guestLink}
                          onClick={() => {
                            authService.startGuest()
                            navigate('/kenalan')
                          }}
                        >
                          {t.login.continueGuest}
                        </button>
                      )}
                    </>
                  ) : mode === 'daftar' && !emailOpen ? (
                    <Button
                      variant="ghost"
                      className={styles.emailToggle}
                      icon={<Icon name="mail" size={18} />}
                      disabled={busy === 'google' || busy === 'apple'}
                      onClick={() => {
                        setFailed(null)
                        setEmailOpen(true)
                      }}
                    >
                      {t.login.emailToggleDaftar}
                    </Button>
                  ) : (
                    <form className={styles.form} onSubmit={submit} noValidate>
                      {mode === 'daftar' && (
                        <Field label={t.login.name} id={ids.name} error={errors.name}>
                          <input
                            id={ids.name}
                            className={styles.input}
                            value={name}
                            autoComplete="name"
                            aria-invalid={Boolean(errors.name)}
                            aria-describedby={errors.name ? `${ids.name}-error` : undefined}
                            onChange={(event) => setName(event.target.value)}
                          />
                        </Field>
                      )}
                      <Field label={t.login.email} id={ids.email} error={errors.email}>
                        <input
                          id={ids.email}
                          className={styles.input}
                          type="email"
                          inputMode="email"
                          autoComplete="email"
                          value={email}
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? `${ids.email}-error` : undefined}
                          onChange={(event) => setEmail(event.target.value)}
                        />
                      </Field>
                      <Field
                        label={t.login.password}
                        id={ids.password}
                        error={errors.password}
                        hint={t.login.passwordHint}
                      >
                        <div className={styles.passwordRow}>
                          <input
                            id={ids.password}
                            className={styles.input}
                            type={show ? 'text' : 'password'}
                            autoComplete={mode === 'daftar' ? 'new-password' : 'current-password'}
                            value={password}
                            aria-invalid={Boolean(errors.password)}
                            aria-describedby={errors.password ? `${ids.password}-error` : undefined}
                            onChange={(event) => setPassword(event.target.value)}
                          />
                          <IconButton
                            icon={show ? 'eyeOff' : 'eye'}
                            label={show ? t.login.hidePassword : t.login.showPassword}
                            className={styles.eye}
                            onClick={() => setShow(!show)}
                          />
                        </div>
                      </Field>
                      {mode === 'masuk' && (
                        <button
                          type="button"
                          className={styles.link}
                          onClick={() => {
                            setResetting(true)
                            setFailed(null)
                            setErrors({})
                          }}
                        >
                          {t.login.forgot}
                        </button>
                      )}
                      <div>
                        <HumanCheck ref={check} locale={localeService.locale} />
                        <Button
                          type="submit"
                          variant="secondary"
                          block
                          loading={busy === 'form'}
                          disabled={busy === 'google' || busy === 'apple'}
                        >
                          {mode === 'daftar' ? t.login.submitDaftar : t.login.submitMasuk}
                        </Button>
                      </div>
                    </form>
                  )}
                </>
              )}
            </>
          )}
          <p className={styles.note}>
            {authService.cloud ? t.login.privacyNoteCloud : t.login.privacyNote}{' '}
            <Link to="/tentang/privasi" className={styles.noteLink}>
              {t.login.privacyLink}
            </Link>
          </p>
        </div>
      </div>
    </main>
  )
}

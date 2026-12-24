/**
 * Pengecekan "bukan bot" (Cloudflare Turnstile) untuk form email: daftar, masuk, dan lupa sandi. Tokennya
 * dikirim ke Supabase, yang memeriksanya kalau perlindungan captcha dinyalakan di sana. Mati kalau
 * VITE_TURNSTILE_SITE_KEY tidak diisi.
 */
const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || null
const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
const WAIT_MS = 12_000

interface Turnstile {
  render(container: HTMLElement, options: Record<string, unknown>): string | undefined
  reset(id: string): void
  remove(id: string): void
}

declare global {
  interface Window {
    turnstile?: Turnstile
  }
}

export interface HumanCheckOptions {
  locale: string
  theme: 'light' | 'dark'
  /** Pengguna diminta mencentang kotak, jadi tempatnya harus tampil. */
  onInteractive: () => void
}

export interface HumanCheckHandle {
  /**
   * Token sekali pakai, atau undefined kalau pengecekan tidak bisa jalan (diblokir browser, jaringan putus).
   * Form tetap dikirim tanpa token; servernya yang memutuskan.
   */
  take(): Promise<string | undefined>
}

let loading: Promise<Turnstile | null> | null = null

function load(): Promise<Turnstile | null> {
  if (window.turnstile) return Promise.resolve(window.turnstile)
  loading ??= new Promise((resolve) => {
    const script = document.createElement('script')
    script.src = SCRIPT
    script.async = true
    script.onload = () => resolve(window.turnstile ?? null)
    script.onerror = () => {
      script.remove()
      loading = null
      resolve(null)
    }
    document.head.append(script)
  })
  return loading
}

export const humanCheckEnabled = SITE_KEY !== null && import.meta.env.MODE !== 'artifact'

export function mountHumanCheck(
  container: HTMLElement,
  { locale, theme, onInteractive }: HumanCheckOptions,
): HumanCheckHandle & { remove(): void } {
  let api: Turnstile | null = null
  let id: string | undefined
  let token: string | null = null
  let spent = false
  let broken = false
  let interactive = false
  let removed = false
  let waiting: ((value: string | null) => void)[] = []

  const settle = (value: string | null) => {
    const list = waiting
    waiting = []
    list.forEach((resolve) => resolve(value))
  }

  const ready = load().then((turnstile) => {
    if (removed) return
    if (!turnstile) {
      broken = true
      return settle(null)
    }
    api = turnstile
    id = turnstile.render(container, {
      sitekey: SITE_KEY,
      language: locale,
      theme,
      size: 'flexible',
      appearance: 'interaction-only',
      // Tokennya diambil lewat callback; input tersembunyi bawaannya tidak dipakai.
      'response-field': false,
      callback: (value: string) => {
        broken = false
        interactive = false
        token = value
        settle(value)
      },
      'expired-callback': () => {
        token = null
      },
      'before-interactive-callback': () => {
        interactive = true
        onInteractive()
      },
      'error-callback': () => {
        broken = true
        interactive = false
        settle(null)
        return true
      },
    })
  })

  const next = () =>
    new Promise<string | null>((resolve) => {
      let timer = 0
      const done = (value: string | null) => {
        window.clearTimeout(timer)
        resolve(value)
      }
      // Selama pengguna sedang diminta mencentang, tunggu sampai selesai.
      const tick = () => {
        if (interactive) timer = window.setTimeout(tick, 1000)
        else {
          waiting = waiting.filter((entry) => entry !== done)
          resolve(null)
        }
      }
      waiting.push(done)
      timer = window.setTimeout(tick, WAIT_MS)
    })

  return {
    async take() {
      if ((spent || broken) && !token && api && id !== undefined) {
        broken = false
        api.reset(id)
      }
      if (!token && (removed || (broken && !api))) return undefined
      const value = token ?? (await next())
      token = null
      spent = true
      return value ?? undefined
    },
    remove() {
      removed = true
      settle(null)
      void ready.then(() => {
        if (api && id !== undefined) api.remove(id)
      })
    },
  }
}

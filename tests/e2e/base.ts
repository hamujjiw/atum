import { test as base } from '@playwright/test'

export * from '@playwright/test'

/**
 * Bahasa bawaan aplikasi sekarang Inggris, sedangkan hampir semua tes menulis teks Indonesia.
 * Setiap halaman memasang `atum:lang=id` lebih dulu bila belum ada (juga setelah `localStorage.clear()`).
 * Tes yang menguji bahasa bawaan memakai `test.use({ defaultLang: null })`.
 */
export const test = base.extend<{
  defaultLang: 'id' | 'en' | null
  shareIntroSeen: boolean
}>({
  defaultLang: ['id', { option: true }],
  shareIntroSeen: [true, { option: true }],
  context: async ({ context, defaultLang, shareIntroSeen }, provide) => {
    if (defaultLang || shareIntroSeen) {
      await context.addInitScript(
        ({ lang, introSeen }) => {
          if (lang) {
            ;(window as unknown as { __atumDefaultLang?: string }).__atumDefaultLang = lang
          }
          try {
            if (lang && localStorage.getItem('atum:lang') === null) {
              localStorage.setItem('atum:lang', lang)
            }
            if (introSeen && localStorage.getItem('atum:prefs') === null) {
              localStorage.setItem('atum:prefs', JSON.stringify({ shareIntroSeen: true }))
            }
          } catch {
            // Penyimpanan diblokir: tidak ada yang bisa dipasang.
          }
        },
        { lang: defaultLang, introSeen: shareIntroSeen },
      )
    }
    await provide(context)
  },
  page: async ({ page, context, browserName }, provide) => {
    if (browserName === 'chromium') {
      // Di Linux dengan ulimit -Hn 4096, Chromium menahan FD shared-memory modul ESM Vite lintas page.goto()
      // sampai GC berjalan; bersihkan tiap beberapa navigasi supaya tes banyak-halaman tidak macet di muatan ke-10.
      const cdp = await context.newCDPSession(page)
      const originalGoto = page.goto.bind(page)
      let navs = 0
      page.goto = (async (...args: Parameters<typeof originalGoto>) => {
        if (++navs % 4 === 0) await cdp.send('HeapProfiler.collectGarbage').catch(() => {})
        return originalGoto(...args)
      }) as typeof page.goto
    }
    await provide(page)
  },
})

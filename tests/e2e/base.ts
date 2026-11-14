import { test as base } from '@playwright/test'

export * from '@playwright/test'

/**
 * Bahasa bawaan aplikasi sekarang Inggris, sedangkan hampir semua tes menulis teks Indonesia.
 * Setiap halaman memasang `atum:lang=id` lebih dulu bila belum ada (juga setelah `localStorage.clear()`).
 * Tes yang menguji bahasa bawaan memakai `test.use({ defaultLang: null })`.
 */
export const test = base.extend<{ defaultLang: 'id' | 'en' | null }>({
  defaultLang: ['id', { option: true }],
  context: async ({ context, defaultLang }, provide) => {
    if (defaultLang) {
      await context.addInitScript((lang) => {
        try {
          if (localStorage.getItem('atum:lang') === null) localStorage.setItem('atum:lang', lang)
        } catch {
          // Penyimpanan diblokir: tidak ada yang bisa dipasang.
        }
      }, defaultLang)
    }
    await provide(context)
  },
})

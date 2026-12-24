import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, devices } from '@playwright/test'

// Server pengembangan dijalankan dari akar repo, bukan dari folder tests.
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')

const PORT = 5199
const CLOUD_PORT = 5198

export default defineConfig({
  testDir: 'e2e',
  timeout: 180_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  reporter: 'list',
  projects: [
    {
      name: 'webkit-seasonal',
      testMatch: 'seasonal-backdrop.spec.ts',
      use: {
        ...devices['iPhone 13 Mini'],
        browserName: 'webkit',
        viewport: { width: 375, height: 660 },
      },
    },
    {
      name: 'webkit-feed',
      testMatch: /feed-(atum|sync)\.spec\.ts/,
      use: {
        ...devices['iPhone 13 Mini'],
        browserName: 'webkit',
        viewport: { width: 375, height: 660 },
      },
    },
    {
      name: 'webkit-cafe-story',
      testMatch: 'cafe-story.spec.ts',
      use: {
        ...devices['iPhone 13 Mini'],
        browserName: 'webkit',
        viewport: { width: 375, height: 660 },
      },
    },
    { name: 'chromium', use: { browserName: 'chromium' } },
    {
      name: 'webkit-placement',
      testMatch: 'flows.spec.ts',
      grep: /tes penempatan/,
      use: {
        ...devices['iPhone 13 Mini'],
        browserName: 'webkit',
        viewport: { width: 375, height: 660 },
      },
    },
    {
      name: 'webkit-assessment',
      testMatch: 'assessment-results.spec.ts',
      use: {
        ...devices['iPhone 13 Mini'],
        browserName: 'webkit',
        viewport: { width: 375, height: 660 },
      },
    },
    {
      name: 'webkit-paw-map',
      testMatch: /paw-(?:map|interleave)\.spec\.ts/,
      use: {
        ...devices['iPhone 13 Mini'],
        browserName: 'webkit',
        viewport: { width: 375, height: 660 },
      },
    },
    {
      name: 'webkit-streak',
      testMatch: 'streak-sheet.spec.ts',
      use: {
        ...devices['iPhone 13 Mini'],
        browserName: 'webkit',
        viewport: { width: 375, height: 660 },
      },
    },
    {
      name: 'webkit-summary',
      testMatch: /(?:summary-motion|milestone|badge-earned)\.spec\.ts/,
      use: {
        ...devices['iPhone 13 Mini'],
        browserName: 'webkit',
        viewport: { width: 375, height: 660 },
      },
    },
    {
      name: 'webkit-answer-reactions',
      testMatch: 'answer-reactions.spec.ts',
      use: {
        ...devices['iPhone 13 Mini'],
        browserName: 'webkit',
        viewport: { width: 375, height: 660 },
      },
    },
    {
      name: 'webkit-furigana',
      testMatch: /(?:furigana-mapping|paw-reading)\.spec\.ts/,
      use: {
        ...devices['iPhone 13 Mini'],
        browserName: 'webkit',
        viewport: { width: 375, height: 660 },
      },
    },
    {
      name: 'webkit-kana-stage',
      testMatch: /kana-(stage|lock)\.spec\.ts/,
      use: {
        ...devices['iPhone 13 Mini'],
        browserName: 'webkit',
        viewport: { width: 375, height: 660 },
      },
    },
    {
      name: 'webkit-kanji',
      testMatch: /(?:kanji-library|exercise-display|flows)\.spec\.ts/,
      grep: /pustaka dan semua|ejaan pelajaran|kartu penjelasan|kilat: ejaan|huruf: kanji|kanji:|migrasi kanji/,
      use: {
        ...devices['iPhone 13 Mini'],
        browserName: 'webkit',
        viewport: { width: 375, height: 660 },
        launchOptions: {},
      },
    },
    {
      name: 'webkit-latsol',
      testMatch: 'latsol.spec.ts',
      grep: /tamu baru|satu set/,
      use: {
        ...devices['iPhone 13 Mini'],
        browserName: 'webkit',
        viewport: { width: 375, height: 660 },
      },
    },
    {
      name: 'webkit-copy-layout',
      testMatch: /(?:about|copy-layout|jlpt-levels|spacing-audit)\.spec\.ts/,
      use: { ...devices['iPhone 13 Mini'], browserName: 'webkit' },
    },
    {
      name: 'webkit-review-layout',
      testMatch: /(?:review-layout|profile-progress)\.spec\.ts/,
      use: {
        ...devices['iPhone 13 Mini'],
        browserName: 'webkit',
        viewport: { width: 375, height: 660 },
        launchOptions: {},
      },
    },
    {
      name: 'webkit-kata',
      testMatch: 'word-card.spec.ts',
      use: {
        ...devices['iPhone 13 Mini'],
        browserName: 'webkit',
        launchOptions: {},
      },
    },
    {
      name: 'webkit-topbar',
      testMatch: /topbar-(?:wardrobe|tabs)\.spec\.ts/,
      use: {
        ...devices['iPhone 13 Mini'],
        browserName: 'webkit',
        viewport: { width: 375, height: 660 },
      },
    },
    {
      name: 'webkit-review',
      testMatch: 'active-srs.spec.ts',
      grep: /Review only taught items/,
      use: {
        ...devices['iPhone 13'],
        browserName: 'webkit',
        viewport: { width: 375, height: 660 },
        launchOptions: {},
      },
    },
    {
      name: 'webkit-hiroshima',
      testMatch: /(?:hiroshima|flows|cloud|koban|english-startup|pattern-cards)\.spec\.ts/,
      grep: /English startup|Hiroshima: rute pelajaran|tawaran tes Hiroshima, paling jauh|akun: migrasi Hiroshima|romaji berhenti|koban: koban terbang|Pola baru:/,
      use: {
        ...devices['iPhone 13 Mini'],
        browserName: 'webkit',
        viewport: { width: 375, height: 660 },
        launchOptions: {},
      },
    },
  ],
  use: {
    baseURL: `http://localhost:${PORT}`,
    viewport: { width: 390, height: 844 },
    locale: 'id-ID',
    // Chromium yang terpasang terpisah (mis. PW_CHROMIUM=/opt/pw-browsers/chromium); kosong memakai bawaan Playwright.
    ...(process.env.PW_CHROMIUM
      ? { launchOptions: { executablePath: process.env.PW_CHROMIUM } }
      : {}),
  },
  webServer: [
    {
      command:
        process.env.E2E_PREVIEW === '1'
          ? `npx vite preview --port ${PORT} --strictPort`
          : `npm run dev -- --port ${PORT} --strictPort`,
      cwd: ROOT,
      url: `http://localhost:${PORT}`,
      reuseExistingServer: !process.env.CI,
    },
    ...(process.env.E2E_PREVIEW === '1'
      ? []
      : [
          {
            // Akun server dengan Supabase tiruan (tests/e2e/fakeSupabase.ts), dipakai cloud.spec.ts.
            command: `npm run dev -- --port ${CLOUD_PORT} --strictPort --bypass-lock`,
            cwd: ROOT,
            url: `http://localhost:${CLOUD_PORT}`,
            env: {
              VITE_SUPABASE_URL: 'https://atum-uji.supabase.test',
              VITE_SUPABASE_PUBLISHABLE_KEY: 'kunci-uji',
              VITE_GOOGLE_CLIENT_ID: 'klien-uji.apps.googleusercontent.com',
              VITE_TURNSTILE_SITE_KEY: 'kunci-situs-uji',
            },
            reuseExistingServer: !process.env.CI,
          },
        ]),
  ],
})

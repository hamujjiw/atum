import { defineConfig } from '@playwright/test'

const PORT = 5199
const CLOUD_PORT = 5198

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 180_000,
  fullyParallel: false,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    viewport: { width: 390, height: 844 },
    locale: 'id-ID',
  },
  webServer: [
    {
      command: `npm run dev -- --port ${PORT} --strictPort`,
      url: `http://localhost:${PORT}`,
      reuseExistingServer: !process.env.CI,
    },
    {
      // Akun server dengan Supabase tiruan (tests/e2e/fakeSupabase.ts), dipakai cloud.spec.ts.
      command: `npm run dev -- --port ${CLOUD_PORT} --strictPort`,
      url: `http://localhost:${CLOUD_PORT}`,
      env: {
        VITE_SUPABASE_URL: 'https://atum-uji.supabase.test',
        VITE_SUPABASE_PUBLISHABLE_KEY: 'kunci-uji',
      },
      reuseExistingServer: !process.env.CI,
    },
  ],
})

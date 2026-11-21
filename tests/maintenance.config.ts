import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'maintenance',
  reporter: 'list',
  use: { viewport: { width: 375, height: 660 } },
  webServer: [
    {
      command:
        'npm run preview -- --outDir node_modules/.cache/atum-production --port 5200 --strictPort',
      url: 'http://localhost:5200',
    },
    {
      command:
        'npm run preview -- --outDir node_modules/.cache/atum-preview --port 5201 --strictPort',
      url: 'http://localhost:5201',
    },
  ],
})

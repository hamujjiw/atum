import { expect, test } from './base.ts'
import { ticketId } from '../../src/domain/city.ts'
import { accountState, seedAccount } from './accounts.ts'

// Peta mengambil Paw kota yang sedang tampil, bukan Paw kota asal yang belum selesai.
test('prefetch Paw: peta Hiroshima lewat tiket mengambil paw-19 walau Paw 3 belum selesai', async ({
  page,
}) => {
  const state = accountState('new')
  state.progress.units[ticketId('hiroshima')] = { status: 'completed', testScore: 1 }
  state.user!.settings.city = 'hiroshima'
  state.user!.settings.arrivals = ['fukuoka', 'hiroshima']
  await seedAccount(page, state)
  const paws: string[] = []
  page.on('request', (request) => {
    const match = request.url().match(/paw-(\d\d)[^/]*\.json/)
    if (match) paws.push(match[1]!)
  })
  await page.goto('/belajar')
  await expect.poll(() => paws, { timeout: 15000 }).toContain('19')
  expect(paws).not.toContain('03')
})

import { expect as baseExpect, test, type Page } from './base.ts'
import { CURRICULUM_VERSION } from '../../src/domain/progressModel.ts'
import { passedKana } from './accounts.ts'
import { FAKE_SUPABASE, fakeSupabase } from './fakeSupabase.ts'
import { expectNoHorizontalScroll, toMap } from './helpers.ts'

/** Popup menunggu tarikan sinkron dan saat tenang: di mesin uji yang sibuk bisa lewat 10 detik. */
const expect = baseExpect.configure({ timeout: 30_000 })

const RINA = {
  id: '11111111-1111-4111-8111-111111111111',
  email: 'rina@contoh.com',
  password: 'rahasia123',
  provider: 'email' as const,
  name: 'Rina',
}

const both = (id: string, en: string) => ({ id, en })
const notice = (kind: string, extra: Record<string, unknown> = {}) => ({
  id: `umum-${kind}`,
  kind,
  title: both('Kaiwa pertama udah buka', 'Your first kaiwa is open'),
  body: both(
    'Coba ngobrol sama kucing di Fukuoka. Cuma dua menit kok.',
    'Try chatting with the cats in Fukuoka. It only takes two minutes.',
  ),
  cta: null,
  options: null,
  ...extra,
})
const PLAN = {
  id: {
    titles: [
      'Terima kasih ya, udah nemenin Atum sejauh ini',
      'Yuk, melangkah lebih jauh!',
      'Lanjut terus bareng Atum Pass',
      'Maneki: sekali bayar, buka selamanya',
      'Tertarik sama Maneki?',
    ],
    next: 'Lanjut',
    back: 'Kembali',
    interested: 'Aku tertarik',
    note: 'Ada masukan? (opsional)',
    stillFree: 'Masih gratis, paket belum dibuka',
    noted: 'Siap, kamu dikabarin pas Maneki dibuka.',
  },
  en: {
    titles: [
      'Thank you for coming this far with Atum',
      'Let’s take it a step further!',
      'Keep going with Atum Pass',
      'Maneki: pay once, unlock forever',
      'Interested in Maneki?',
    ],
    next: 'Next',
    back: 'Back',
    interested: 'I’m interested',
    note: 'Any thoughts? (optional)',
    stillFree: 'Still free, plans aren’t open yet',
    noted: 'Got it, we’ll tell you when Maneki opens.',
  },
}
const NEWS = {
  id: {
    titles: [
      'Belajar huruf jadi lebih gampang',
      'Simulasi JFT lagi gratis',
      'Ada Balap Kucing tiap minggu',
    ],
    open: 'Lihat balapan',
  },
  en: {
    titles: [
      'Learning characters just got easier',
      'The JFT simulation is free for now',
      'There’s a Cat Race every week',
    ],
    open: 'See the race',
  },
}
const NOTICES = [
  notice('info'),
  notice('event', { cta: { label: both('Lihat event', 'See the event'), path: '/event' } }),
  notice('promo', { cta: { label: both('Buka Toko', 'Open the shop'), path: '/lemari?tab=toko' } }),
  notice('penting'),
  notice('polling', {
    options: [
      both('Kafe', 'Café'),
      both('Stasiun', 'Station'),
      both('Minimarket', 'Convenience store'),
      both('Warung ramen', 'Ramen shop'),
    ],
  }),
  notice('terima-kasih'),
]

const DATE_NOTICE = notice('polling', {
  title: both('Enaknya paket mulai kapan?', 'When should plans start?'),
  cta: { label: both('Selesai', 'Done'), path: '/beli?polling=mulai' },
  options: [both('30 Desember', 'December 30'), both('1 Januari', 'January 1')],
})
const DATE_POLL = {
  id: {
    titles: [
      'Atum bakal punya paket berbayar',
      'Dapetnya apa aja?',
      'Kamu bakal pilih yang mana?',
      'Enaknya mulai kapan?',
      'Ada kritik atau saran buat Atum?',
    ],
    note: 'Tulis di sini (opsional)',
    next: 'Lanjut',
    back: 'Kembali',
    done: 'Selesai',
    date: /1 Januari/,
    voted: '1.338 orang udah milih',
  },
  en: {
    titles: [
      'Paid plans are coming to Atum',
      'What do you get?',
      'Which one would you pick?',
      'When should we start?',
      'Any feedback for Atum?',
    ],
    note: 'Write it here (optional)',
    next: 'Next',
    back: 'Back',
    done: 'Done',
    date: /January 1/,
    voted: '1,338 people have voted',
  },
}

async function signedIn(page: Page, lang: 'id' | 'en' = 'id') {
  await page.setViewportSize({ width: 375, height: 660 })
  const server = await fakeSupabase(page, [{ ...RINA }])
  server.seed('profiles', {
    id: RINA.id,
    display_name: 'Rina',
    provider: 'email',
    content_version: CURRICULUM_VERSION,
    mascot: 'miko',
    costume: null,
    onboarding: {
      reason: 'budaya',
      dailyGoal: 2,
      kana: 'none',
      startUnit: 'u1',
      completedAt: Date.now(),
    },
    settings: { autoAudio: true, sfx: true, haptics: true, arrivals: ['fukuoka'] },
    stats: { xpTotal: 250, lessonsCompleted: 3, streakCurrent: 0, streakLongest: 2 },
    history: {},
    badges: {},
    created_at: '2026-12-01T00:00:00Z',
  })
  server.seed('progress', {
    user_id: RINA.id,
    lessons: {},
    units: {},
    placement: { kana: passedKana() },
    guest_lesson_used: false,
  })
  await page.goto('/mulai')
  await page.getByRole('button', { name: 'Aku sudah punya akun', exact: true }).click()
  await page.getByLabel('Email').fill(RINA.email)
  await page.getByLabel('Kata sandi', { exact: true }).fill(RINA.password)
  await page.locator('form').getByRole('button', { name: 'Masuk', exact: true }).click()
  await toMap(page)
  if (lang === 'en') await page.evaluate(() => localStorage.setItem('atum:lang', 'en'))
  return server
}

const popup = (page: Page) => page.locator('dialog[open]')

test.describe('popup pengumuman', () => {
  test.use({ baseURL: 'http://localhost:5198' })

  for (const lang of ['id', 'en'] as const)
    test(`semua jenis muat di 375 x 660 dan hanya tampil sekali (${lang})`, async ({
      page,
    }, testInfo) => {
      const server = await signedIn(page, lang)
      for (const item of NOTICES) {
        server.announce(item)
        await page.goto('/belajar')
        await expect(popup(page)).toContainText(item.title[lang])
        const fits = await popup(page).evaluate(
          (node) =>
            node.scrollHeight <= node.clientHeight + 1 &&
            node.getBoundingClientRect().height <= innerHeight,
        )
        expect(fits, item.kind).toBe(true)
        await expectNoHorizontalScroll(page)
        await page.waitForTimeout(400)
        await page.screenshot({ path: testInfo.outputPath(`${item.kind}-${lang}.png`) })
        await popup(page).getByRole('button').last().click()
        await expect(popup(page)).toHaveCount(0)
        await expect
          .poll(() => server.announcementsDone.some((row) => row.p_id === item.id))
          .toBe(true)
      }
      await page.goto('/belajar')
      await page.waitForTimeout(2500)
      await expect(popup(page)).toHaveCount(0)
    })

  test('tombol membuka halamannya, polling mengirim pilihan, dan Penting tidak tertutup Esc', async ({
    page,
  }) => {
    const server = await signedIn(page)
    server.announce(NOTICES[1]!)
    await page.goto('/belajar')
    await popup(page).getByRole('button', { name: 'Lihat event' }).click()
    await expect(page).toHaveURL(/\/event$/)

    server.announce(NOTICES[4]!)
    await page.goto('/belajar')
    await popup(page).getByRole('button', { name: 'Stasiun' }).click()
    await expect(page.getByText('Makasih udah jawab!')).toBeVisible()
    await expect
      .poll(() => server.announcementsDone)
      .toEqual([
        { p_id: 'umum-event', p_cta: true, p_answer: null },
        { p_id: 'umum-polling', p_cta: true, p_answer: 1 },
      ])

    server.announce(NOTICES[3]!)
    await page.goto('/belajar')
    await expect(popup(page)).toBeVisible()
    await page.keyboard.press('Escape')
    await page.keyboard.press('Escape')
    await expect(popup(page)).toContainText('Penting')
    await popup(page).getByRole('button', { name: 'Aku udah baca' }).click()
    await expect(popup(page)).toHaveCount(0)
  })

  test('tidak muncul di tengah pelajaran, dan catatan yang gagal dikirim ulang tanpa popup kedua', async ({
    page,
  }) => {
    const server = await signedIn(page)
    server.announce(NOTICES[0]!)
    const pulled = page.waitForResponse(`${FAKE_SUPABASE}/rest/v1/rpc/sync_pull`)
    await page.goto('/pelajari-kana/hira')
    await pulled
    await page.waitForTimeout(2500)
    await expect(popup(page)).toHaveCount(0)

    await page.goto('/belajar')
    server.failNextWrite('announcement_done')
    await popup(page).getByRole('button', { name: 'Oke' }).click()
    await expect(popup(page)).toHaveCount(0)
    expect(server.announcementsDone).toHaveLength(0)
    await page.goto('/belajar')
    await expect.poll(() => server.announcementsDone.length).toBe(1)
    await expect(popup(page)).toHaveCount(0)
  })

  for (const lang of ['id', 'en'] as const)
    test(`pengenalan paket: lima halaman muat dan tombol tertarik tercatat (${lang})`, async ({
      page,
    }, testInfo) => {
      const server = await signedIn(page, lang)
      const p = PLAN[lang]
      server.announce(
        notice('info', { cta: { label: both('Aku tertarik', 'I’m interested'), path: '/paket' } }),
      )
      await page.goto('/belajar')
      await expect(popup(page).getByRole('heading', { name: p.titles[0] })).toBeVisible()
      await expect(popup(page).getByRole('button')).toHaveCount(1)
      await page.keyboard.press('Escape')
      await page.keyboard.press('Escape')
      await page.mouse.click(5, 5)
      for (const size of [
        { width: 360, height: 640 },
        { width: 375, height: 660 },
      ]) {
        await page.setViewportSize(size)
        for (const [index, title] of p.titles.entries()) {
          await expect(popup(page).getByRole('heading', { name: title })).toBeVisible()
          await expect(popup(page).getByText(p.stillFree)).toHaveCount(
            index === 2 || index === 3 ? 1 : 0,
          )
          const fits = await popup(page).evaluate(
            (node) =>
              node.scrollHeight <= node.clientHeight + 1 &&
              node.getBoundingClientRect().height <= innerHeight,
          )
          expect(fits, `${title} ${size.width}`).toBe(true)
          if (index === 3)
            expect(
              await popup(page)
                .getByText(/^(Cuma 100 slot|Only 100 slots)$/)
                .evaluate(
                  (node) =>
                    node.parentElement!.getBoundingClientRect().right -
                    node.getBoundingClientRect().right,
                ),
              'label slot tetap di dalam kartu',
            ).toBeGreaterThanOrEqual(12)
          await expectNoHorizontalScroll(page)
          await page.waitForTimeout(300)
          await page.screenshot({
            path: testInfo.outputPath(`paket-${size.width}-${index + 1}-${lang}.png`),
          })
          if (index < p.titles.length - 1)
            await popup(page).getByRole('button', { name: p.next }).click()
        }
        if (size.width === 360)
          for (let step = 0; step < p.titles.length - 1; step++)
            await popup(page).getByRole('button', { name: p.back }).click()
      }
      await popup(page).getByRole('textbox', { name: p.note }).fill('Semoga ada diskon pelajar')
      await popup(page).getByRole('button', { name: p.interested }).click()
      await expect(popup(page)).toHaveCount(0)
      await expect(page.getByText(p.noted)).toBeVisible()
      await expect(page).toHaveURL(/\/belajar$/)
      await expect
        .poll(() => server.announcementsDone)
        .toEqual([{ p_id: 'umum-info', p_cta: true, p_answer: null }])
      await expect
        .poll(() => server.feedbacks.map((row) => row.note))
        .toEqual(['[Paket] Semoga ada diskon pelajar'])
    })

  for (const lang of ['id', 'en'] as const)
    test(`kabar fitur baru: tiga halaman muat dan tombolnya membuka balapan (${lang})`, async ({
      page,
    }, testInfo) => {
      const server = await signedIn(page, lang)
      const { titles, open } = NEWS[lang]
      const { next, back } = PLAN[lang]
      server.announce(
        notice('info', { cta: { label: both(open, open), path: '/peringkat?kabar=desember' } }),
      )
      await page.goto('/belajar')
      for (const size of [
        { width: 360, height: 640 },
        { width: 375, height: 660 },
      ]) {
        await page.setViewportSize(size)
        for (const [index, title] of titles.entries()) {
          await expect(popup(page).getByRole('heading', { name: title })).toBeVisible()
          if (index === 0)
            await expect(popup(page).locator('svg[viewBox="0 0 109 109"]')).toHaveCount(3)
          const fits = await popup(page).evaluate(
            (node) =>
              node.scrollHeight <= node.clientHeight + 1 &&
              node.getBoundingClientRect().height <= innerHeight,
          )
          expect(fits, `${title} ${size.width}`).toBe(true)
          await expectNoHorizontalScroll(page)
          await page.waitForTimeout(300)
          await page.screenshot({
            path: testInfo.outputPath(`kabar-${size.width}-${index + 1}-${lang}.png`),
          })
          if (index < titles.length - 1)
            await popup(page).getByRole('button', { name: next }).click()
        }
        if (size.width === 360)
          for (let step = 0; step < titles.length - 1; step++)
            await popup(page).getByRole('button', { name: back }).click()
      }
      await popup(page).getByRole('button', { name: open }).click()
      await expect(page).toHaveURL(/\/peringkat/)
      await expect
        .poll(() => server.announcementsDone)
        .toEqual([{ p_id: 'umum-info', p_cta: true, p_answer: null }])
    })

  for (const lang of ['id', 'en'] as const)
    test(`polling tanggal: lima halaman muat, hasil tanggal tampil, dua jawaban dan sarannya tercatat (${lang})`, async ({
      page,
    }, testInfo) => {
      const server = await signedIn(page, lang)
      const p = DATE_POLL[lang]
      server.announce(DATE_NOTICE)
      server.setVotes({ '0': 97, '1': 1240 })
      await page.goto('/belajar')
      await expect(popup(page).getByRole('heading', { name: p.titles[0] })).toBeVisible()
      await page.keyboard.press('Escape')
      await page.keyboard.press('Escape')
      await page.mouse.click(5, 5)
      for (const size of [
        { width: 360, height: 640 },
        { width: 375, height: 660 },
      ]) {
        await page.setViewportSize(size)
        for (const [index, title] of p.titles.entries()) {
          await expect(popup(page).getByRole('heading', { name: title })).toBeVisible()
          const shot = async (name: string) => {
            const fits = await popup(page).evaluate(
              (node) =>
                node.scrollHeight <= node.clientHeight + 1 &&
                node.getBoundingClientRect().height <= innerHeight,
            )
            expect(fits, `${name} ${size.width}`).toBe(true)
            await expectNoHorizontalScroll(page)
            await page.waitForTimeout(300)
            await page.screenshot({
              path: testInfo.outputPath(`tanggal-${size.width}-${name}-${lang}.png`),
            })
          }
          await shot(String(index + 1))
          if (index === 3) {
            if (size.width === 360)
              await expect(popup(page).getByRole('button', { name: p.next })).toBeDisabled()
            await popup(page).getByRole('radio', { name: p.date }).click()
            await expect(popup(page).getByRole('status')).toHaveText(p.voted)
            await shot('4-hasil')
          }
          if (index === 2) {
            if (size.width === 360)
              await expect(popup(page).getByRole('button', { name: p.next })).toBeDisabled()
            await expect(popup(page).getByRole('radio', { name: /Maneki/ })).toContainText(
              /(Cuma|Only) \d+ slot/,
            )
            await popup(page).getByRole('radio', { name: 'Atum Pass' }).click()
            await expect(popup(page)).not.toContainText('97')
          }
          if (index === 4) {
            await popup(page)
              .getByRole('textbox', { name: p.note })
              .fill('  Tambah latihan bicara, sama contoh kalimat yang lebih santai ya. Makasih!  ')
            await shot('5-isi')
          }
          if (index < p.titles.length - 1)
            await popup(page).getByRole('button', { name: p.next }).click()
        }
        if (size.width === 360)
          for (let step = 0; step < p.titles.length - 1; step++)
            await popup(page).getByRole('button', { name: p.back }).click()
      }
      await popup(page).getByRole('button', { name: p.done }).click()
      await expect(popup(page)).toHaveCount(0)
      await expect
        .poll(() => server.announcementsDone)
        .toEqual([{ p_id: 'umum-polling', p_cta: true, p_answer: 1, p_plan: 1 }])
      await expect
        .poll(() => server.feedbacks.map((row) => row.note))
        .toEqual([
          '[Paket] Tambah latihan bicara, sama contoh kalimat yang lebih santai ya. Makasih!',
        ])
    })

  test('polling tanggal: jumlah suara bergerak sendiri selama popupnya terbuka', async ({
    page,
  }) => {
    await page.clock.install()
    const server = await signedIn(page)
    server.announce(DATE_NOTICE)
    server.setVotes({ '0': 97, '1': 1240 })
    await page.goto('/belajar')
    await expect(popup(page)).toBeVisible({ timeout: 15_000 })
    await popup(page).getByRole('button', { name: 'Lanjut' }).click()
    await popup(page).getByRole('button', { name: 'Lanjut' }).click()
    await popup(page).getByRole('radio', { name: 'Atum Pass' }).click()
    await popup(page).getByRole('button', { name: 'Lanjut' }).click()
    const picked = popup(page).getByRole('radio', { name: /1 Januari/ })
    await picked.click()
    await expect(picked).toContainText('1.241')
    server.setVotes({ '0': 98, '1': 1250 })
    await page.clock.fastForward(11_000)
    await expect(picked).toContainText('1.251')
    await expect(picked).toBeChecked()
    // Gagal sekali: angka terakhir tetap tampil.
    server.setVotes(null)
    await page.clock.fastForward(11_000)
    await expect(picked).toContainText('1.251')
  })

  test('polling tanggal tetap bisa dijawab saat jumlah suaranya gagal dimuat', async ({ page }) => {
    const server = await signedIn(page)
    server.announce(DATE_NOTICE)
    await page.goto('/belajar')
    await popup(page).getByRole('button', { name: 'Lanjut' }).click()
    await popup(page).getByRole('button', { name: 'Lanjut' }).click()
    await popup(page).getByRole('radio', { name: 'Gratis dulu' }).click()
    await popup(page).getByRole('button', { name: 'Lanjut' }).click()
    await popup(page)
      .getByRole('radio', { name: /1 Januari/ })
      .click()
    await expect(popup(page).getByRole('status')).toHaveText('Bantu kami pilih tanggalnya, ya.')
    await popup(page).getByRole('button', { name: 'Lanjut' }).click()
    await popup(page).getByRole('button', { name: 'Selesai' }).click()
    await expect
      .poll(() => server.announcementsDone)
      .toEqual([{ p_id: 'umum-polling', p_cta: true, p_answer: 1, p_plan: 2 }])
    // Isian dibiarkan kosong: tidak ada saran kosong yang terkirim.
    expect(server.feedbacks).toEqual([])
  })
})

test('dashboard: membuat pengumuman dengan pratinjau langsung dua bahasa lalu mematikannya', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/admin/dashboard/pengumuman')
  await expect(page.getByRole('heading', { level: 1, name: 'Pengumuman' })).toBeVisible()
  const publish = page.getByRole('button', { name: 'Terbitkan', exact: true })
  await expect(publish).toBeDisabled()
  await page.getByLabel('Jenis').selectOption('event')
  await page.getByLabel('Judul Indonesia').fill('Event Oshogatsu mulai')
  await page.getByLabel('Judul Inggris').fill('Oshogatsu is here')
  await page.getByLabel('Isi Indonesia').fill('Satu. Dua. Tiga.')
  await page.getByLabel('Isi Inggris').fill('Collect 10 stamps by January 15.')
  await expect(page.getByText('Isi paling banyak 2 kalimat.')).toBeVisible()
  await page.getByLabel('Isi Indonesia').fill('Kumpulin 10 cap sampai 15 Januari.')
  await page.getByLabel('Tombol menuju').selectOption('/event')
  await page.getByLabel('Tombol Indonesia').fill('Lihat event')
  await page.getByLabel('Tombol Inggris').fill('See the event')

  const preview = page.getByRole('complementary', { name: 'Pratinjau' })
  await expect(preview).toContainText('Event Oshogatsu mulai')
  await preview.getByRole('button', { name: 'Inggris' }).click()
  await expect(preview).toContainText('Oshogatsu is here')
  await expect(preview.getByRole('button', { name: 'See the event' })).toBeVisible()
  await expect(popup(page)).toHaveCount(0)
  await page.screenshot({ path: testInfo.outputPath('dashboard.png'), fullPage: true })

  // Popup paket: teksnya sudah jadi, jadi hanya tujuan dan tanggal yang diisi.
  await page.getByRole('combobox', { name: 'Popup' }).selectOption('paket')
  await expect(page.getByLabel('Judul Indonesia')).toHaveCount(0)
  await expect(publish).toBeEnabled()
  await preview.getByRole('button', { name: 'Indonesia' }).click()
  await page.screenshot({ path: testInfo.outputPath('dashboard-paket.png'), fullPage: true })
  for (let step = 0; step < 4; step++) await preview.getByRole('button', { name: 'Lanjut' }).click()
  await expect(preview.getByRole('button', { name: 'Aku tertarik' })).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('dashboard-paket-5.png'), fullPage: true })
  await preview.getByRole('button', { name: 'Nanti dulu' }).click()
  await expect(preview).toContainText('Terima kasih ya')

  await page.getByRole('combobox', { name: 'Popup' }).selectOption('kabar')
  await expect(page.getByLabel('Untuk siapa')).toHaveValue('baca-paket')
  await expect(preview).toContainText('Belajar huruf jadi lebih gampang')
  await expect(publish).toBeEnabled()
  await page.screenshot({ path: testInfo.outputPath('dashboard-kabar.png'), fullPage: true })
  // Pratinjau di HP lebih sempit dari layarnya: gambar hurufnya tetap di dalam kartu.
  for (const width of [390, 360, 320]) {
    await page.setViewportSize({ width, height: 844 })
    const art = preview.locator('svg[viewBox="0 0 109 109"]')
    await expect(art).toHaveCount(3)
    const inside = await art.evaluateAll((nodes) => {
      const card = nodes[0]!.parentElement!.parentElement!.getBoundingClientRect()
      return nodes.every((node) => {
        const box = node.getBoundingClientRect()
        return box.width > 40 && box.left >= card.left - 1 && box.right <= card.right + 1
      })
    })
    expect(inside, `gambar huruf ${width}`).toBe(true)
  }
  await preview.screenshot({ path: testInfo.outputPath('dashboard-kabar-hp.png') })
  await page.setViewportSize({ width: 1280, height: 900 })

  // Polling tanggal: teksnya sudah jadi, hanya tanggalnya yang diisi.
  await page.getByRole('combobox', { name: 'Popup' }).selectOption('tanggal')
  await expect(page.getByLabel('Untuk siapa')).toHaveValue('semua')
  await expect(page.getByLabel('Judul Indonesia')).toHaveCount(0)
  await expect(publish).toBeDisabled()
  await page.getByLabel('Pilihan 1 Indonesia').fill('30 Desember')
  await page.getByLabel('Pilihan 1 Inggris').fill('December 30')
  await page.getByLabel('Pilihan 2 Indonesia').fill('1 Januari')
  await page.getByLabel('Pilihan 2 Inggris').fill('January 1')
  await expect(publish).toBeEnabled()
  await preview.getByRole('button', { name: 'Lanjut' }).click()
  await preview.getByRole('button', { name: 'Lanjut' }).click()
  await preview.getByRole('radio', { name: 'Atum Pass' }).click()
  await preview.getByRole('button', { name: 'Lanjut' }).click()
  await expect(preview.getByRole('radio', { name: '1 Januari' })).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('dashboard-tanggal.png'), fullPage: true })

  await page.getByRole('combobox', { name: 'Popup' }).selectOption('sendiri')
  await page.getByLabel('Untuk siapa').selectOption('semua')
  await page.getByLabel('Judul Indonesia').fill('Event Oshogatsu mulai')
  await page.getByLabel('Judul Inggris').fill('Oshogatsu is here')
  await page.getByLabel('Isi Indonesia').fill('Kumpulin 10 cap sampai 15 Januari.')
  await page.getByLabel('Isi Inggris').fill('Collect 10 stamps by January 15.')

  await publish.click()
  await page.getByRole('button', { name: 'Ya, terbitkan' }).click()
  await expect(page.getByText('Pengumuman tersimpan.')).toBeVisible()
  const row = page.getByRole('row', { name: /Event Oshogatsu mulai/ })
  await expect(row).toContainText(/Tayang sampai \d\d \S+/)
  await expect(row).toContainText('23.59 WIB')
  await row.getByRole('button', { name: 'Matikan' }).click()
  await expect(row).toContainText('Dimatikan')

  await page.setViewportSize({ width: 375, height: 660 })
  await expectNoHorizontalScroll(page)
  await page.screenshot({ path: testInfo.outputPath('dashboard-hp.png'), fullPage: true })
})

test('dashboard: Pengumuman live menampilkan kartu hasil, isian bebas, dan tombol matikan', async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/admin/dashboard/pengumuman')
  const nav = page.getByRole('navigation', { name: 'Navigasi Dashboard' })
  await nav.getByRole('link', { name: 'Pengumuman live' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Pengumuman live' })).toBeVisible()
  expect((await nav.boundingBox())!.height).toBeLessThan(60)

  const plan = page.getByRole('region', { name: 'Nanti ada paket berbayar' })
  const card = (label: string) => plan.locator('article', { hasText: label })
  await expect(card('Selesai baca')).toContainText('53')
  await expect(card('Tertarik')).toContainText('17')
  await expect(card('Nanti dulu')).toContainText('36')
  await expect(card('Isian bebas')).toContainText('2')
  await expect(card('Tayang sampai')).toContainText('6 hari lagi')
  await expect(plan.getByText('Semoga ada paket pelajar.')).toBeVisible()
  const dates = page.getByRole('region', { name: 'Enaknya paket mulai kapan?' })
  await expect(dates.getByRole('region', { name: 'Paket yang dipilih' })).toContainText('Maneki')
  await expect(dates.getByRole('region', { name: 'Jawaban' })).toContainText('1 Januari')
  await expect(dates.locator('article', { hasText: 'Isian bebas' })).toContainText('2')
  await expect(dates.getByRole('region', { name: 'Isian bebas' })).toContainText(
    'Semoga ada paket pelajar.',
  )
  await page.screenshot({ path: testInfo.outputPath('live.png'), fullPage: true })
  await page.getByRole('radio', { name: 'Gelap' }).click()
  await page.screenshot({ path: testInfo.outputPath('live-gelap.png'), fullPage: true })
  await page.getByRole('radio', { name: 'Terang' }).click()

  for (const [label, file] of [
    ['Pengumuman', 'pengumuman'],
    ['Paket', 'paket'],
    ['Polling', 'polling'],
  ] as const) {
    await nav.getByRole('link', { name: label, exact: true }).click()
    await expect(page.getByRole('heading', { level: 1, name: label, exact: true })).toBeVisible()
    await expect(page.getByRole('radiogroup', { name: 'Rentang waktu' })).toHaveCount(0)
    await page.waitForTimeout(400)
    await page.screenshot({ path: testInfo.outputPath(`${file}.png`) })
  }

  await nav.getByRole('link', { name: 'Pengumuman live' }).click()
  await page.setViewportSize({ width: 375, height: 660 })
  await expectNoHorizontalScroll(page)
  await page.screenshot({ path: testInfo.outputPath('live-hp.png'), fullPage: true })
  await plan.getByRole('button', { name: 'Matikan' }).click()
  await plan.getByRole('button', { name: 'Ya, matikan' }).click()
  await expect(plan).toHaveCount(0)
})

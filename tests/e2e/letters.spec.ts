import { expect, test, type Page } from './base.ts'
import { freshStart } from './helpers'
import {
  letterAddressee,
  letterLocation,
  letterSortOrder,
  type LetterScript,
} from '../../src/domain/letters.ts'
import type { Course } from '../../src/domain/content.ts'
import stagesJson from '../../content/stages.json' with { type: 'json' }
import lettersJson from '../../content/letters.json' with { type: 'json' }
import chatsJson from '../../content/chats.json' with { type: 'json' }
import storiesJson from '../../content/stories.json' with { type: 'json' }

test('narasi 12/12: total obrolan/cerita/surat lintas 11 kota dan urutan kronologis surat tahap Paw', () => {
  const course = stagesJson as unknown as Course
  const letters = lettersJson.letters as unknown as LetterScript[]
  expect(chatsJson.chats).toHaveLength(132)
  expect(storiesJson.stories).toHaveLength(132)
  expect(letters).toHaveLength(118)
  const byCity = new Map<string, number>()
  for (const letter of letters) {
    const loc = letterLocation(course, letter)
    expect(loc).toBeTruthy()
    expect(loc!.pawStage).toBeGreaterThanOrEqual(1)
    expect(loc!.pawStage).toBeLessThanOrEqual(12)
    byCity.set(loc!.city, (byCity.get(loc!.city) ?? 0) + 1)
  }
  expect(byCity.get('fukuoka') ?? 0).toBe(0)
  expect(byCity.get('hiroshima')).toBe(10)
  for (const city of [
    'okayama',
    'kobe',
    'osaka',
    'kyoto',
    'nagoya',
    'shizuoka',
    'yokohama',
    'tokyo',
    'sendai',
  ]) {
    expect(byCity.get(city)).toBe(12)
  }
  const byId = (id: string) => letters.find((entry) => entry.id === id)!
  expect(letterSortOrder(course, byId('surat-h3'))).toBeLessThan(
    letterSortOrder(course, byId('surat-h10')),
  )
  expect(letterSortOrder(course, byId('surat-h10'))).toBeLessThan(
    letterSortOrder(course, byId('surat-h4')),
  )
  expect(letterSortOrder(course, byId('surat-os9'))).toBeLessThan(
    letterSortOrder(course, byId('surat-os1')),
  )
  expect(letterSortOrder(course, byId('surat-sd12'))).toBeLessThan(
    letterSortOrder(course, byId('surat-sd7')),
  )
})

test('surat: nama di teks Jepang memakai kana atau sapaan, bukan huruf Latin', () => {
  for (const [name, expected] of [
    ['Atum', 'アトム'],
    ['Ace', 'エース'],
    ['Tama', 'タマ'],
    ['はな', 'はな'],
    ['XYZ', 'あなた'],
    ['É', 'あなた'],
    ['Łukasz', 'あなた'],
  ])
    expect(letterAddressee(name!)).toBe(expected)
})

test('surat: baca ulang dari soal kedua mempertahankan kemajuan kuis', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await openLetter(page, 'surat-h3')
  await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  await page.getByRole('button', { name: 'Selesai membaca', exact: true }).click()
  await page.getByRole('group').last().getByRole('button').first().click()
  await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  const progress = page.getByRole('progressbar', { name: 'Paham suratnya?' })
  await expect(progress).toHaveAttribute('aria-valuetext', 'Soal 2 dari 3')
  await page.getByRole('button', { name: 'Lihat surat lagi' }).click()
  await page.getByRole('button', { name: 'Kembali ke soal', exact: true }).click()
  await expect(progress).toHaveAttribute('aria-valuetext', 'Soal 2 dari 3')
})

for (const [width, height] of [
  [1024, 640],
  [1280, 600],
]) {
  test(`surat: koreksi tetap bisa dilanjutkan di desktop ${width} x ${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: width!, height: height! })
    await openLetter(page, 'surat-h3')
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
    await page.getByRole('button', { name: 'Selesai membaca', exact: true }).click()
    await page
      .getByRole('group')
      .last()
      .getByRole('button', { name: 'Sekolah', exact: true })
      .click()
    const next = page.getByRole('button', { name: 'Lanjut', exact: true })
    await expect(next).toBeInViewport({ ratio: 1 })
    await next.click()
    await expect(page.getByRole('progressbar', { name: 'Paham suratnya?' })).toHaveAttribute(
      'aria-valuetext',
      'Soal 2 dari 3',
    )
  })
}

/** Ucapan terakhir yang dikirim ke speechSynthesis; klip rekaman dimatikan supaya semua suara lewat sini. */
async function recordSpeech(page: Page) {
  await page.addInitScript(() => {
    const spoken: string[] = []
    ;(window as unknown as { spoken: string[] }).spoken = spoken
    const synth = window.speechSynthesis as SpeechSynthesis | undefined
    if (synth) {
      let token = 0
      synth.cancel = () => {
        token += 1
      }
      synth.speak = (utterance: SpeechSynthesisUtterance) => {
        const my = token
        spoken.push(utterance.text)
        window.setTimeout(() => {
          if (my === token) utterance.onstart?.(new Event('start') as SpeechSynthesisEvent)
        }, 10)
        window.setTimeout(() => {
          if (my === token) utterance.onend?.(new Event('end') as SpeechSynthesisEvent)
        }, 60)
      }
    }
    delete (window as { AudioContext?: unknown }).AudioContext
  })
}

async function openLetter(page: Page, letterId: string, stage = 4) {
  await freshStart(page)
  await page.getByRole('button', { name: 'Coba mode demo' }).click()
  await page.getByRole('button', { name: /Mulai Hiroshima/ }).click()
  await page.evaluate((stage) => {
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? 'null')
    state.progress.units[`tahap-${stage}-ujian`] = { status: 'completed' }
    localStorage.setItem('atum:v1', JSON.stringify(state))
  }, stage)
  await page.goto(`/surat/${letterId}`)
}

test('surat: penutup surat Hiroshima terakhir dapat dibaca di HP kecil', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 })
  await openLetter(page, 'surat-h9', 21)
  // Lembar dibagi per baris (letters.py SHEET_LINES), jadi penutupnya ada di lembar 2 dan terbaca tanpa gulir.
  await page.getByRole('button', { name: 'Ke lembar 2' }).click()
  const body = page.locator('[class*="sheetBody"]')
  const ending = body.locator('p').filter({ hasText: /また会.*いましょう。/ })
  await expect(ending).toBeVisible()
  await expect(ending.locator('span').last()).toBeInViewport({ ratio: 1 })
  await expect(body).toHaveJSProperty('scrollTop', 0)
})

// Nama contoh Kuro di soal paham dulu tampil apa adanya (surat-h9 di aplikasi live); kini {nama} diganti nama kucingmu.
test('surat: soal paham menyebut nama kucingmu, bukan Kuro', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await openLetter(page, 'surat-h9', 21)
  const name = await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1') ?? 'null')
    return state.user.settings?.catName ?? ''
  })
  await page.getByRole('button', { name: 'Ke lembar 2' }).click()
  await page.getByRole('button', { name: 'Selesai membaca', exact: true }).click()
  const progress = page.getByRole('progressbar', { name: 'Paham suratnya?' })
  const total = Number((await progress.getAttribute('aria-valuetext'))!.match(/dari (\d+)/)![1])
  let named = false
  for (let index = 0; index < total; index += 1) {
    const quiz = page.locator('body')
    await expect(quiz).not.toContainText('Kuro')
    await expect(quiz).not.toContainText('{nama}')
    if (name && (await quiz.textContent())!.includes(name)) named = true
    await page.getByRole('group').last().getByRole('button').first().click()
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  }
  if (name) expect(named).toBe(true)
})

test('surat: arti kata dapat didengar dan disimpan lewat papan ketik di kertas panjang', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 })
  await openLetter(page, 'surat-h9', 21)
  const word = page
    .locator('[class*="sheetBody"]')
    .getByRole('button', { name: 'ニュース', exact: true })
    .first()
  await word.focus()
  await page.keyboard.press('Enter')
  const glossary = page.getByRole('dialog', { name: 'ニュース', exact: true })
  await expect(glossary.getByRole('button', { name: 'Dengar kata' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(glossary.getByRole('button', { name: 'Simpan', exact: true })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(glossary.getByRole('button', { name: 'Disimpan', exact: true })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(glossary).toHaveCount(0)
  await expect(word).toBeFocused()
})

test('surat: selesai pertama memberi 10 XP lewat langkah ringkasan pelajaran', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 660 })
  await openLetter(page, 'surat-h3')
  await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  await page.getByRole('button', { name: 'Selesai membaca', exact: true }).click()
  for (let index = 0; index < 3; index += 1) {
    await page.getByRole('group').last().getByRole('button').first().click()
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  }
  await page.getByRole('button', { name: 'Lewati', exact: true }).click()
  await expect(page.locator('[data-summary-step="score"]')).toBeVisible()
  await expect(page.getByRole('group', { name: 'Total XP: +10', exact: true })).toBeVisible()
  // Preset Mulai Hiroshima punya streak 6 hari, jadi surat ini memberi lencana streak-7 di layarnya sendiri
  // (layar lencana terpisah, permintaan pemilik 30 November 2026, commit ed946140).
  for (const step of ['progress', 'streak', 'badge:streak-7', 'rewards']) {
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
    await expect(page.locator(`[data-summary-step="${step}"]`)).toBeVisible()
  }
})

for (const { best, note } of [
  { best: 15_000, note: '10 detik lebih cepat dari sebelumnya!' },
  { best: 2_000, note: 'Waktu terbaikmu 2 detik.' },
]) {
  test(`surat: baca ulang menunjukkan ${note}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 })
    const start = new Date('2026-11-23T06:00:00Z')
    await page.clock.setFixedTime(start)
    await openLetter(page, 'surat-h3')
    await page.evaluate((best) => {
      const state = JSON.parse(localStorage.getItem('atum:v1') ?? 'null')
      state.progress.lessons['surat-h3'] = {
        ...state.progress.lessons['surat-h3'],
        completedAt: Date.now(),
        readMsBest: best,
      }
      localStorage.setItem('atum:v1', JSON.stringify(state))
    }, best)
    await page.reload()
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
    await page.clock.setFixedTime(new Date(start.getTime() + 5_000))
    await page.getByRole('button', { name: 'Selesai membaca', exact: true }).click()
    for (let index = 0; index < 3; index += 1) {
      await page.getByRole('group').last().getByRole('button').first().click()
      await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
    }
    await page.getByRole('button', { name: 'Lewati', exact: true }).click()
    await expect(page.getByText(note, { exact: true })).toBeInViewport({ ratio: 1 })
    await expect(page.locator('[data-summary-stat="xp"]')).toHaveCount(0)
    await expect(page.getByRole('group', { name: /^(Waktu|Rekor baru!): 0:05$/ })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeInViewport({
      ratio: 1,
    })
    expect(
      await page.evaluate(() => {
        const state = JSON.parse(localStorage.getItem('atum:v1') ?? 'null')
        return state.progress.lessons['surat-h3'].readMsBest
      }),
    ).toBe(Math.min(best, 5_000))
  })
}

test('surat: diputar otomatis saat dibuka dan tombol Dengarkan dapat menghentikan atau memutar ulang', async ({
  page,
}) => {
  await recordSpeech(page)
  await page.setViewportSize({ width: 375, height: 660 })
  await openLetter(page, 'surat-h3')
  const dialog = page.getByRole('dialog', { name: /Surat dari Atum/ })

  const stop = dialog.getByRole('button', { name: 'Berhenti mendengarkan' })
  await expect(stop).toHaveAttribute('aria-pressed', 'true')
  // Satu kalimat disorot; kalimat bisa terdiri dari beberapa potongan kata.
  await expect(dialog.locator('[class*="heard"]').first()).toBeVisible()
  const spoken = () => page.evaluate(() => (window as unknown as { spoken: string[] }).spoken)
  await expect.poll(async () => (await spoken()).length).toBeGreaterThanOrEqual(1)
  // Kalimat berikutnya menyusul dengan sendirinya.
  await expect
    .poll(async () => (await spoken()).length, { timeout: 6000 })
    .toBeGreaterThanOrEqual(2)

  await stop.click()
  const listen = dialog.getByRole('button', { name: 'Dengarkan surat' })
  await expect(listen).toHaveAttribute('aria-pressed', 'false')
  await expect(dialog.locator('[class*="heard"]')).toHaveCount(0)
  const count = (await spoken()).length
  await page.waitForTimeout(2200)
  expect((await spoken()).length).toBe(count)

  // Mengetuk lagi memulai pemutaran ulang.
  await listen.click()
  await expect(dialog.getByRole('button', { name: 'Berhenti mendengarkan' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})

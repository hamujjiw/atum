import { expect, test, type Locator, type Page } from './base'
import { applyPreset } from './helpers'

async function expectCaret(field: Locator, position: number) {
  expect(await field.evaluate((input: HTMLInputElement) => input.selectionStart)).toBe(position)
}

async function checkTyping(page: Page, field: Locator) {
  const reset = async () => {
    await field.fill('')
    await field.focus()
  }
  for (const delay of [0, 80]) {
    await reset()
    await page.keyboard.type('gakuseijanaidesu', { delay })
    await expect(field).toHaveValue('がくせいじゃないです')
  }
  await reset()
  await page.keyboard.type('jannai')
  await expect(field).toHaveValue('じゃんない')
  await reset()
  await page.keyboard.type('jai')
  await expectCaret(field, 3)
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.type('n')
  await expect(field).toHaveValue('じゃnい')
  await expectCaret(field, 3)
  await page.keyboard.type('a')
  await expect(field).toHaveValue('じゃない')
  await expectCaret(field, 3)
  await page.keyboard.press('Backspace')
  await expect(field).toHaveValue('じゃい')
  await expectCaret(field, 2)
  await page.keyboard.type('na')
  await expect(field).toHaveValue('じゃない')
  await expectCaret(field, 3)
  await reset()
  await page.keyboard.type('jai')
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.type('nn')
  await expect(field).toHaveValue('じゃnnい')
  await expectCaret(field, 4)
  await page.keyboard.type('a')
  await expect(field).toHaveValue('じゃんない')
  await expectCaret(field, 4)
  await reset()
  await expect(field).toHaveValue('')
  await page.keyboard.type('#')
  await expect(field).toHaveValue('#')
}

test('romaji typing preserves pending n and the editing caret in review', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await applyPreset(page, /^Pelajar aktif/)
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    state.user.settings.autoAudio = false
    state.srs.items = {}
    state.srs.words = {
      'vocab:ohayou': { lvl: 4, due: 1, last: 1, ok: 8, ng: 0 },
    }
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.addInitScript(() => {
    Math.random = () => 0.999
  })
  await page.goto('/ulangan/sesi')
  const input = page.getByRole('textbox', { name: 'Jawabanmu' })
  await expect(input).toBeVisible()
  await checkTyping(page, input)
})

test('romaji typing preserves pending n and the editing caret in NPC chat', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await applyPreset(page, /^Pelajar aktif/)
  await page.getByRole('button', { name: /^Ngobrol sama/ }).click()
  const input = page.getByLabel('Ketik balasanmu')
  const replies = page.getByRole('group', { name: 'Pilih balasanmu' })
  for (let turn = 0; turn < 5; turn++) {
    await expect(input.or(replies)).toBeVisible({ timeout: 15000 })
    if (await input.isVisible()) break
    await replies.getByRole('button').first().click()
    await page.getByRole('button', { name: 'Periksa', exact: true }).click()
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  }
  await expect(input).toBeVisible()
  await checkTyping(page, input)
})

test('keyboard HP yang mengirim ulang komposisi tidak menggandakan huruf', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await applyPreset(page, /^Pelajar aktif/)
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    state.user.settings.autoAudio = false
    state.srs.items = {}
    state.srs.words = { 'vocab:ohayou': { lvl: 4, due: 1, last: 1, ok: 8, ng: 0 } }
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.addInitScript(() => {
    Math.random = () => 0.999
  })
  await page.goto('/ulangan/sesi')
  const field = page.getByRole('textbox', { name: 'Jawabanmu' })
  const toggle = page.locator('[data-kana-toggle] button')
  const cdp = await page.context().newCDPSession(page)
  const compose = (text: string) =>
    cdp.send('Input.imeSetComposition', {
      text,
      selectionStart: text.length,
      selectionEnd: text.length,
    })
  const commit = (text: string) => cdp.send('Input.insertText', { text })
  const restart = async () => {
    await toggle.nth(0).click()
    await field.fill('')
    await field.focus()
  }

  await restart()
  for (const text of ['d', 'de', 'des', 'desu']) await compose(text)
  await commit('desu')
  await expect(field).toHaveValue('です')

  // Aksara diganti saat "de" masih dipegang keyboard: "de" sudah jadi で, lalu keyboard mengirim "desu" utuh.
  await restart()
  await compose('d')
  await compose('de')
  await toggle.nth(1).click()
  await expect(field).toHaveValue('で')
  await compose('des')
  await compose('desu')
  await commit('desu')
  await expect(field).toHaveValue('でス')

  // Belum ada yang diubah jadi kana, jadi huruf pertamanya tidak boleh hilang.
  await restart()
  await compose('d')
  await toggle.nth(1).click()
  await compose('de')
  await compose('desu')
  await commit('desu')
  await expect(field).toHaveValue('デス')

  // Huruf pertama masuk langsung, lalu keyboard mengirim ulang katanya utuh (laporan 25 Desember 2026: "ddesu").
  await restart()
  await commit('d')
  await compose('de')
  await expect(field).toHaveValue('で')
  await compose('des')
  await compose('desu')
  await commit('desu')
  await expect(field).toHaveValue('です')

  // Katanya dikirim ulang tiap huruf, termasuk sesudah salah ketik dihapus.
  await restart()
  for (const text of ['w', 'wa', 'waq']) await commit(text)
  await page.keyboard.press('Backspace')
  for (const text of ['wat', 'wata', 'watashi']) await commit(text)
  await expect(field).toHaveValue('わたし')

  // Di tengah kalimat kursornya tetap di ujung ketikan, bukan loncat ke akhir.
  await restart()
  await commit('koredesu')
  await field.evaluate((input: HTMLInputElement) => input.setSelectionRange(2, 2))
  await commit('m')
  for (const text of ['ma', 'mad', 'mada']) await compose(text)
  await commit('mada')
  await expect(field).toHaveValue('これまだです')
  await expectCaret(field, 4)

  // Yang memang diketik dua kali tetap dua kali.
  await restart()
  for (const text of ['a', 'a']) await commit(text)
  await expect(field).toHaveValue('ああ')
  await restart()
  for (let word = 0; word < 2; word++) {
    for (const text of ['i', 'ir', 'iro']) await compose(text)
    await commit('iro')
  }
  await expect(field).toHaveValue('いろいろ')
})

test('huruf tidak dobel di semua cara keyboard HP mengirim ketikan', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await applyPreset(page, /^Pelajar aktif/)
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    state.user.settings.autoAudio = false
    state.srs.items = {}
    state.srs.words = { 'vocab:ohayou': { lvl: 4, due: 1, last: 1, ok: 8, ng: 0 } }
    localStorage.setItem('atum:v1', JSON.stringify(state))
  })
  await page.addInitScript(() => {
    Math.random = () => 0.999
  })
  await page.goto('/ulangan/sesi')
  const field = page.getByRole('textbox', { name: 'Jawabanmu' })
  await expect(field).toBeVisible()
  const cdp = await page.context().newCDPSession(page)
  const compose = (text: string) =>
    cdp.send('Input.imeSetComposition', {
      text,
      selectionStart: text.length,
      selectionEnd: text.length,
    })
  const commit = (text: string) => cdp.send('Input.insertText', { text })
  const composeFrom = async (word: string, from: number) => {
    for (let end = from; end <= word.length; end++) await compose(word.slice(0, end))
    await commit(word)
  }
  const letters = async (text: string) => {
    for (const letter of text) await commit(letter)
  }
  const keyboards: Record<string, (word: string) => Promise<unknown>> = {
    'per huruf': letters,
    'komposisi kata': (word) => composeFrom(word, 1),
    'komposisi per huruf': async (word) => {
      for (const letter of word) {
        await compose(letter)
        await commit(letter)
      }
    },
    'huruf pertama langsung': async (word) => {
      await commit(word[0])
      await composeFrom(word, 2)
    },
    'tiga huruf langsung': async (word) => {
      await letters(word.slice(0, 3))
      await composeFrom(word, 4)
    },
    'komposisi putus lalu ulang': async (word) => {
      await compose(word.slice(0, 2))
      await commit(word.slice(0, 2))
      await composeFrom(word, 3)
    },
    'kata utuh tiap huruf': async (word) => {
      for (let end = 1; end <= word.length; end++) await commit(word.slice(0, end))
    },
    'salah ketik lalu dihapus': async (word) => {
      await commit(word[0])
      await compose(word.slice(0, 2))
      await compose(word.slice(0, 3))
      await compose(`${word.slice(0, 3)}q`)
      await page.keyboard.press('Backspace')
      await composeFrom(word, 4)
    },
    'mundur dua huruf': async (word) => {
      await commit(word[0])
      for (const end of [2, 3, 2, 1]) await compose(word.slice(0, end))
      await composeFrom(word, 2)
    },
  }
  const words = [
    ['desu', 'です'],
    ['anata', 'あなた'],
    ['gakkou', 'がっこう'],
    ['kyoushitsu', 'きょうしつ'],
  ]
  for (const [name, type] of Object.entries(keyboards)) {
    for (const [word, kana] of words) {
      await field.fill('')
      await field.focus()
      await type(word)
      await expect(field, `${name}: ${word}`).toHaveValue(kana)

      await field.fill('これは')
      await field.focus()
      await field.evaluate((input: HTMLInputElement) => input.setSelectionRange(2, 2))
      await type(word)
      await expect(field, `${name}: ${word}, tengah kalimat`).toHaveValue(`これ${kana}は`)
      await expectCaret(field, 2 + kana.length)
    }
  }
})

import { expect, test } from './base.ts'
import { accountState, seedAccount } from './accounts.ts'
import { expectNoHorizontalScroll, settled } from './helpers.ts'
import { KANJI_GROUPS } from '../../src/domain/confusable.ts'
import { pawWordSections } from '../../src/domain/pawWords.ts'
import items from '../../content/items.json' with { type: 'json' }

const PICTURED = new Set(
  (Array.isArray(items) ? items : Object.values(items))
    .filter((item) => 'emoji' in item)
    .map((item) => item.jp),
)
const done = { lvl: 1, due: 0, ok: 1, ng: 0, last: 1 }
const evidence = { completedAt: 1, bestAccuracy: 1, timesCompleted: 1, sessionsDone: 1 }

test('terkunci saat belum ada pasangan mirip atau kurang dari 4 butir dipelajari', async ({
  page,
}) => {
  const state = accountState('new')
  await seedAccount(page, state)

  for (const viewport of [
    { width: 360, height: 640 },
    { width: 375, height: 660 },
  ]) {
    await page.setViewportSize(viewport)
    await page.goto('/kata')
    await page.getByRole('button', { name: 'Latihan', exact: true }).click()
    await settled(page)
    await expectNoHorizontalScroll(page)
    const kataMirip = page.getByRole('button', { name: /Kata mirip/ })
    const kilatKata = page.getByRole('button', { name: /Kilat 1 menit/ })
    await expect(kataMirip).toBeDisabled()
    await expect(kataMirip).toContainText('Belum ada pasangan mirip')
    await expect(kilatKata).toBeDisabled()
    await expect(kilatKata).toContainText('Pelajari 4 kata dulu')

    await page.goto('/kana')
    await page.getByRole('radio', { name: 'Kanji', exact: true }).click()
    await page.getByRole('button', { name: 'Latihan', exact: true }).click()
    await settled(page)
    await expectNoHorizontalScroll(page)
    const kilatKanji = page.getByRole('button', { name: /Kilat 1 menit/ })
    await expect(kilatKanji).toBeDisabled()
    await expect(kilatKanji).toContainText('Pelajari 4 kanji dulu')
  }

  // Akses langsung rute terkunci kembali ke papan masing-masing.
  await page.goto('/latihan-kata/mirip')
  await expect(page).toHaveURL(/\/kata$/)
  await page.goto('/kana/kilat/kanji')
  await expect(page).toHaveURL(/\/kana$/)
})

test('kanji mirip dan kilat kanji: soal dari kelompok yang sama, tanpa furigana bocor, muat tanpa gulir', async ({
  page,
}) => {
  const state = accountState('new')
  for (let paw = 1; paw <= 18; paw += 1) {
    state.progress.lessons[`paw-${String(paw).padStart(2, '0')}:palm`] = evidence
  }
  for (const glyph of ['人', '入', '八', '大', '犬', '天', '日', '目']) {
    state.srs.items[`kanji:${glyph}`] = { ...done }
  }
  await seedAccount(page, state)

  await page.setViewportSize({ width: 375, height: 660 })
  await page.goto('/kana')
  await page.getByRole('radio', { name: 'Kanji', exact: true }).click()
  await page.getByRole('button', { name: 'Latihan', exact: true }).click()

  const kanjiMirip = page.getByRole('button', { name: 'Kanji mirip', exact: true })
  const kilatKanji = page.getByRole('button', { name: 'Kilat 1 menit', exact: true })
  await expect(kanjiMirip).toBeEnabled()
  await expect(kilatKanji).toBeEnabled()

  // 1. Kanji mirip: setiap pilihan harus berasal dari satu kelompok KANJI_GROUPS yang sama dan tanpa furigana.
  await kanjiMirip.click()
  await expect(page).toHaveURL(/\/latihan-kana\/kanji\/mirip$/)
  await expect(page.getByRole('heading', { name: 'Pilih kanjinya', exact: true })).toBeVisible()

  const choiceGroup = page.getByRole('group', { name: 'Jawabanmu', exact: true })
  await expect(choiceGroup.locator('rt')).toHaveCount(0)
  const choices = (await choiceGroup.getByRole('button').allTextContents()).map((text) =>
    text.trim(),
  )
  expect(choices.length).toBeGreaterThanOrEqual(2)
  const sharedGroup = KANJI_GROUPS.some((group) => choices.every((ch) => group.includes(ch)))
  expect(sharedGroup, `Pilihan ${choices.join(', ')} tidak satu kelompok`).toBe(true)

  for (const viewport of [
    { width: 360, height: 640 },
    { width: 375, height: 660 },
  ]) {
    await page.setViewportSize(viewport)
    await settled(page)
    await expectNoHorizontalScroll(page)
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(
      viewport.height,
    )
  }

  // 2. Kilat kanji: layar mulai dan layar soal berjalan serta muat tanpa gulir.
  await page.goto('/kana')
  await page.getByRole('radio', { name: 'Kanji', exact: true }).click()
  await page.getByRole('button', { name: 'Latihan', exact: true }).click()
  await page.getByRole('button', { name: 'Kilat 1 menit', exact: true }).click()
  await expect(page).toHaveURL(/\/kana\/kilat\/kanji$/)
  await expect(page.getByText('60 detik', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Mulai', exact: true }).click()
  await expect(
    page.getByRole('group', { name: 'Jawabanmu', exact: true }).getByRole('button').first(),
  ).toBeVisible()
  for (const viewport of [
    { width: 360, height: 640 },
    { width: 375, height: 660 },
  ]) {
    await page.setViewportSize(viewport)
    await settled(page)
    await expectNoHorizontalScroll(page)
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(
      viewport.height,
    )
  }
})

test('kata mirip dan pintasan kilat kata di tab Kata: pengecoh ketat dari pasangan mirip', async ({
  page,
}) => {
  const state = accountState('new')
  // Tandai unit awal selesai agar activeSrs mengikutkan kosakata yang sudah dipelajari untuk latihan & Kilat kata.
  for (const unitId of ['f-u1', 'f-u2', 'f-u5', 'h-u11', 'h-u15', 'k2-u4']) {
    state.progress.units[unitId] = { status: 'completed' }
  }
  for (const key of ['one', 'two', 'three', 'four']) {
    state.progress.lessons[`paw-01:${key}`] = { ...evidence, sessionsDone: 3 }
  }
  // Isi pasangan minimal (いいえ / いえ, てんき / でんき) plus kata tidak mirip (みず) dan kata Paw 1.
  for (const id of ['vocab:iie', 'vocab:ie', 'vocab:tenki', 'vocab:denki', 'vocab:mizu']) {
    state.srs.items[id] = { ...done }
  }
  for (const word of pawWordSections[0]!.words) {
    state.srs.items[word.id] = { ...done }
  }
  await seedAccount(page, state)

  await page.setViewportSize({ width: 375, height: 660 })
  await page.goto('/kata')
  await page.getByRole('button', { name: 'Lainnya', exact: true }).click()

  const kataMirip = page.getByRole('button', { name: 'Kata mirip', exact: true })
  const kilatKata = page.getByRole('button', { name: 'Kilat 1 menit', exact: true })
  await expect(kataMirip).toBeEnabled()
  await expect(kilatKata).toBeEnabled()

  // 1. Kata mirip: pasangan minimal plus bentuk lain yang beda satu ciri bunyi, tidak pernah pengecoh acak (みず).
  await kataMirip.click()
  await expect(page).toHaveURL(/\/latihan-kata\/mirip$/)
  const choiceButtons = page
    .getByRole('group', { name: 'Jawabanmu', exact: true })
    .getByRole('button')
  await expect(choiceButtons.first()).toBeVisible()
  const rawChoices = await choiceButtons.evaluateAll((nodes) =>
    nodes.map((node) => {
      const clone = node.cloneNode(true) as HTMLElement
      clone.querySelectorAll('rt').forEach((rt) => rt.remove())
      return clone.textContent?.trim() ?? ''
    }),
  )
  expect(rawChoices.length).toBeGreaterThanOrEqual(3)
  expect(rawChoices).not.toContain('みず')
  const validPairs = [
    ['いいえ', 'いえ'],
    ['てんき', 'でんき'],
  ]
  const matchesPair = validPairs.some((pair) => pair.every((word) => rawChoices.includes(word)))
  expect(matchesPair, `Pilihan ${rawChoices.join(', ')} harus memuat pasangan minimal`).toBe(true)

  for (const viewport of [
    { width: 360, height: 640 },
    { width: 375, height: 660 },
  ]) {
    await page.setViewportSize(viewport)
    await settled(page)
    await expectNoHorizontalScroll(page)
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(
      viewport.height,
    )
  }

  // 2. Pintasan Kilat kata di tab Kata membuka /ulangan/kilat yang sudah ada.
  await page.goto('/kata')
  await page.getByRole('button', { name: 'Lainnya', exact: true }).click()
  await page.getByRole('button', { name: 'Kilat 1 menit', exact: true }).click()
  await expect(page).toHaveURL(/\/ulangan\/kilat$/)
  await expect(page.getByRole('button', { name: 'Mulai', exact: true })).toBeVisible()
})

test('ukuran huruf pilihan Kata mirip seragam saat mencampur 1 huruf kana dan 2+ huruf di HP dan desktop', async ({
  page,
}) => {
  const allWords = pawWordSections.flatMap((section) => section.words)
  const go = allWords.find((word) => word.jp === 'ご')
  const ko = allWords.find((word) => word.jp === 'こ')
  expect(go && ko, 'pasangan ご dan こ harus ada di kata Paw').toBeTruthy()

  const state = accountState('new')
  state.progress.units['f-u1'] = { status: 'completed' }
  for (const pawId of ['paw-04', 'paw-05']) {
    for (const key of ['one', 'two', 'three', 'four']) {
      state.progress.lessons[`${pawId}:${key}`] = { ...evidence, sessionsDone: 9 }
    }
  }
  state.srs.items[go!.id] = { ...done }
  state.srs.items[ko!.id] = { ...done }
  await seedAccount(page, state)

  await page.setViewportSize({ width: 375, height: 660 })
  await page.goto('/latihan-kata/mirip')
  const choiceButtons = page
    .getByRole('group', { name: 'Jawabanmu', exact: true })
    .getByRole('button')
  await expect(choiceButtons).toHaveCount(4)

  const measureSizes = () =>
    choiceButtons.evaluateAll((nodes) =>
      nodes.map((node) => {
        const textEl =
          node.querySelector<HTMLElement>('[lang="ja"][class*="text"]') ??
          node.querySelector<HTMLElement>('span') ??
          node
        const clone = node.cloneNode(true) as HTMLElement
        clone.querySelectorAll('rt').forEach((rt) => rt.remove())
        return {
          text: clone.textContent?.trim() ?? '',
          fontSize: parseFloat(getComputedStyle(textEl).fontSize),
        }
      }),
    )

  for (const viewport of [
    { width: 375, height: 660 },
    { width: 1280, height: 800 },
  ]) {
    await page.setViewportSize(viewport)
    await settled(page)
    await expectNoHorizontalScroll(page)
    const measured = await measureSizes()
    expect(measured.map((entry) => entry.text).sort()).toEqual(['こ', 'こう', 'ご', 'ごう'])
    const sizes = new Set(measured.map((entry) => entry.fontSize))
    expect(
      sizes.size,
      `Semua pilihan di ${viewport.width}x${viewport.height} harus seukuran: ${JSON.stringify(measured)}`,
    ).toBe(1)
    expect(measured[0]!.fontSize).toBe(22)
  }
})

test('ukuran huruf kartu Pasangkan seragam saat mencampur kata 1 huruf kana dan 2+ huruf di HP dan desktop', async ({
  page,
}) => {
  const allWords = pawWordSections.flatMap((section) => section.words)
  const wanted = ['ご', 'こ', 'いいえ', 'みず', 'いぬ']
  const picked = wanted.map((jp) => {
    const found = allWords.find((word) => word.jp === jp)
    expect(found, `kata ${jp} harus ada di kata Paw`).toBeTruthy()
    return found!
  })

  const state = accountState('new')
  state.progress.units['f-u1'] = { status: 'completed' }
  // Simpan langsung ke `srs.words` (jalur "Pelajari kata") agar `activeSrs` hanya berisi 5 kata uji ini.
  state.srs.words ??= {}
  for (const word of picked) {
    state.srs.items[word.id] = { ...done }
    state.srs.words[word.id] = { ...done }
  }
  await seedAccount(page, state)

  await page.setViewportSize({ width: 375, height: 660 })
  await page.goto('/latihan-kata')

  for (let i = 0; i < 4; i++) {
    const choices = page.getByRole('group', { name: 'Jawabanmu', exact: true }).getByRole('button')
    await expect(choices.first()).toBeVisible()
    await choices.first().click()
    await page.getByRole('button', { name: 'Periksa', exact: true }).click()
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  }

  const leftButtons = page.locator('button[lang="ja"]')
  await expect(leftButtons).toHaveCount(5)

  const measureSizes = () =>
    leftButtons.evaluateAll((nodes) =>
      nodes.map((node) => {
        const textEl =
          node.querySelector<HTMLElement>('[lang="ja"][class*="text"]') ??
          node.querySelector<HTMLElement>('span') ??
          node
        const clone = node.cloneNode(true) as HTMLElement
        clone.querySelectorAll('rt').forEach((rt) => rt.remove())
        return {
          text: clone.textContent?.trim() ?? '',
          fontSize: parseFloat(getComputedStyle(textEl).fontSize),
        }
      }),
    )

  for (const viewport of [
    { width: 375, height: 660 },
    { width: 1280, height: 800 },
  ]) {
    await page.setViewportSize(viewport)
    await settled(page)
    await expectNoHorizontalScroll(page)
    const measured = await measureSizes()
    expect(measured.map((entry) => entry.text).sort()).toEqual([
      'いいえ',
      'いぬ',
      'こ',
      'ご',
      'みず',
    ])
    const sizes = new Set(measured.map((entry) => entry.fontSize))
    expect(
      sizes.size,
      `Semua kartu kiri di ${viewport.width}x${viewport.height} harus seukuran: ${JSON.stringify(measured)}`,
    ).toBe(1)
    expect(measured[0]!.fontSize).toBe(22)
  }
})

test('kilat 1 menit: layar mulai terpusat di desktop 1440x900 dan audio suara tidak pernah tumpang tindih', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.addInitScript(() => {
    localStorage.setItem('atum:pref:adminAllLearned', 'true')
    const tracker = { active: new Set<AudioBufferSourceNode>(), max: 0, starts: 0 }
    ;(window as unknown as { __flashVoice?: typeof tracker }).__flashVoice = tracker
    const origStart = AudioBufferSourceNode.prototype.start
    const origStop = AudioBufferSourceNode.prototype.stop
    AudioBufferSourceNode.prototype.start = function (...args) {
      if ((this.buffer?.length ?? 0) > 1) {
        tracker.starts += 1
        tracker.active.add(this)
        if (tracker.active.size > tracker.max) tracker.max = tracker.active.size
        this.addEventListener('ended', () => tracker.active.delete(this), { once: true })
      }
      return origStart.apply(this, args)
    }
    AudioBufferSourceNode.prototype.stop = function (...args) {
      tracker.active.delete(this)
      return origStop.apply(this, args)
    }
  })

  const state = accountState('new')
  state.auth = { status: 'linked', provider: 'email', uid: 'admin-flash-audit', admin: true }
  if (!state.user) throw new Error('Akun uji belum ada')
  state.user.settings.autoAudio = true
  state.user.settings.sfx = true
  await seedAccount(page, state)

  for (const route of ['/kana/kilat/hira', '/ulangan/kilat']) {
    await page.goto(route)
    await expect(page.getByRole('button', { name: 'Mulai', exact: true })).toBeVisible()
    await settled(page)

    const layout = await page.evaluate(() => {
      const card = document
        .querySelector<HTMLElement>('section[aria-labelledby]')!
        .getBoundingClientRect()
      const dock = document
        .querySelector<HTMLElement>('[class*="introDock"]')!
        .getBoundingClientRect()
      const top = document
        .querySelector<HTMLElement>('[class*="introTop"]')
        ?.getBoundingClientRect()
      const blockTop = top ? top.top : card.top
      return {
        above: blockTop,
        below: window.innerHeight - dock.bottom,
        cardLeft: card.left,
        cardWidth: card.width,
        dockLeft: dock.left,
        dockWidth: dock.width,
        topLeft: top?.left ?? card.left,
        topWidth: top?.width ?? card.width,
      }
    })
    expect(
      Math.abs(layout.above - layout.below),
      `${route}: ${JSON.stringify(layout)}`,
    ).toBeLessThanOrEqual(8)
    expect(Math.round(layout.cardWidth), route).toBe(440)
    expect(Math.abs(layout.cardLeft - layout.dockLeft), route).toBeLessThanOrEqual(1)
    expect(Math.abs(layout.cardLeft - layout.topLeft), route).toBeLessThanOrEqual(1)

    await page.evaluate(() => {
      const tracker = (
        window as unknown as {
          __flashVoice?: { active: Set<AudioBufferSourceNode>; max: number; starts: number }
        }
      ).__flashVoice
      if (tracker) {
        tracker.active.clear()
        tracker.max = 0
        tracker.starts = 0
      }
    })

    await page.getByRole('button', { name: 'Mulai', exact: true }).click()
    for (let i = 0; i < 6; i += 1) {
      const choice = page
        .getByRole('group', { name: 'Jawabanmu', exact: true })
        .getByRole('button')
        .first()
      await expect(choice).toBeVisible()
      await page.waitForTimeout(180)
      await choice.click()
      await page.waitForTimeout(360)
    }

    const audio = await page.evaluate(() => {
      const tracker = (
        window as unknown as {
          __flashVoice?: { active: Set<AudioBufferSourceNode>; max: number; starts: number }
        }
      ).__flashVoice
      return { max: tracker?.max ?? 0, starts: tracker?.starts ?? 0 }
    })
    expect(
      audio.max,
      `${route}: audio tumpang tindih (${JSON.stringify(audio)})`,
    ).toBeLessThanOrEqual(1)
  }
})

test('WordCard: L10 menampilkan emoji Paw, teks panjang tidak menimpa tombol audio, dan homograf tidak meminjam emoji salah', async ({
  page,
}) => {
  const allWords = pawWordSections.flatMap((section) => section.words)
  const byKey = (key: string) => {
    const found = allWords.find((word) => word.key === key)
    expect(found, `kata ${key} harus ada`).toBeTruthy()
    return found!
  }
  const emojiKeys = ['student', 'self', 'teacher']
  const longWord = byKey('tetsudatte-itadakemasenka')
  const state = accountState('new')
  state.progress.units['f-u1'] = { status: 'completed' }
  state.srs.words ??= {}
  // Tepat 3 kata ber-emoji + 1 kata terpanjang (13 huruf, tanpa emoji) agar keempatnya selalu
  // muncul sebelum soal L05 di indeks 4, dengan minimal 1 L10Emoji dan longWord selalu teruji.
  for (const word of [...emojiKeys.map(byKey), longWord]) {
    state.srs.items[word.id] = { ...done }
    state.srs.words[word.id] = { ...done }
  }
  await seedAccount(page, state)
  await page.setViewportSize({ width: 375, height: 660 })
  await page.goto('/latihan-kata')

  let emojiSeen = 0
  let wordSeen = 0
  let longSeen = false
  for (let i = 0; i < 4; i += 1) {
    // Tunggu transisi keluar soal sebelumnya selesai sehingga sisi depan kartu baru benar-benar aktif.
    await expect(page.getByRole('button', { name: 'Periksa', exact: true })).toBeVisible()
    const front = page
      .locator('[class*="wordFront"]:not([class*="wordBack"])[aria-hidden="false"]')
      .first()
    await expect(front).toBeVisible()
    const heading = (await page.locator('h1').first().textContent())?.trim() ?? ''
    await expectNoHorizontalScroll(page)
    if (heading === 'Bahasa Jepangnya yang mana?') {
      emojiSeen += 1
      const emojiText = (await front.locator('[class*="wordEmoji"]').textContent())?.trim() ?? ''
      expect(emojiText.length, `soal ${i} L10Emoji tidak boleh kosong`).toBeGreaterThan(0)
      await expect(front.locator('[class*="wordMeaning"]')).toHaveText(/\S/)
    } else if (heading === 'Apa artinya?') {
      wordSeen += 1
      const jpText = (await front.locator('[class*="wordJp"]').textContent())?.trim() ?? ''
      expect(jpText.length, `soal ${i} L10 word tidak boleh kosong`).toBeGreaterThan(0)
      if (jpText.includes('てつだって')) longSeen = true
      // Dibaca dalam satu bingkai: kartu masih bergeser masuk saat soal berganti.
      const [jpBox, sayBox] = await front.evaluate((card) =>
        ['wordJp', 'wordSay'].map((name) => {
          const box = card.querySelector(`[class*="${name}"]`)?.getBoundingClientRect()
          return box ? { x: box.x, y: box.y, width: box.width, height: box.height } : null
        }),
      )
      expect(jpBox && sayBox).toBeTruthy()
      const overlaps =
        jpBox!.x < sayBox!.x + sayBox!.width &&
        jpBox!.x + jpBox!.width > sayBox!.x &&
        jpBox!.y < sayBox!.y + sayBox!.height &&
        jpBox!.y + jpBox!.height > sayBox!.y
      expect(
        overlaps,
        `teks "${jpText}" menimpa tombol audio (jp=${JSON.stringify(jpBox)} say=${JSON.stringify(sayBox)})`,
      ).toBe(false)
    }
    const choices = page.getByRole('group', { name: 'Jawabanmu', exact: true }).getByRole('button')
    await choices.first().click()
    await page.getByRole('button', { name: 'Periksa', exact: true }).click()
    const back = page.locator('[class*="wordBack"][aria-hidden="false"]').first()
    const backMeaning = (await back.locator('[class*="wordMeaning"]').textContent())?.trim() ?? ''
    expect(backMeaning.length).toBeGreaterThan(0)
    await expectNoHorizontalScroll(page)
    await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  }
  expect(emojiSeen).toBeGreaterThanOrEqual(1)
  expect(wordSeen).toBeGreaterThanOrEqual(2)
  expect(longSeen).toBe(true)

  // Pastikan 8 homograf tidak meminjam emoji arti lain, sementara pasangan aslinya tetap punya emoji.
  const homographCheck = await page.evaluate(async () => {
    // @ts-expect-error Served by the Vite test server.
    const { wordItem } = await import('/src/screens/words/words.ts')
    // @ts-expect-error Served by the Vite test server.
    const { pawWordSections: sections } = await import('/src/domain/pawWords.ts')
    const list = sections.flatMap((s: { words: Array<{ key: string }> }) => s.words)
    const emojiOf = (key: string) =>
      wordItem(list.find((w: { key: string }) => w.key === key)).emoji
    return {
      noEmoji: [
        'title',
        'hon-counter',
        'hai-counter',
        'get-off-masu',
        'wind',
        'bridge-n',
        'seki-seat',
        'shika-only',
        'desk',
        'stomach',
        'ticket-gate',
        'zabuton',
        'moufu',
      ].map((k) => [k, emojiOf(k) ?? null]),
      keepEmoji: [
        ['three', emojiOf('three') ?? null],
        ['book', emojiOf('book') ?? null],
        ['yes', emojiOf('yes') ?? null],
        ['orimasu', emojiOf('orimasu') ?? null],
        ['kaze-cold', emojiOf('kaze-cold') ?? null],
        ['chopsticks', emojiOf('chopsticks') ?? null],
        ['seki', emojiOf('seki') ?? null],
        ['deer', emojiOf('deer') ?? null],
      ],
    }
  })
  for (const [key, emoji] of homographCheck.noEmoji) {
    expect(emoji, `${key} tidak boleh memakai emoji lama yang salah`).toBeNull()
  }
  for (const [key, emoji] of homographCheck.keepEmoji) {
    expect(emoji, `kata asli ${key} harus tetap punya emoji`).toBeTruthy()
  }
})

for (const lang of ['id', 'en'] as const)
  test(`soal bergambar menampilkan arti di bawah gambar dan muat tanpa gulir (${lang})`, async ({
    page,
  }, testInfo) => {
    // Kata bergambar dengan arti terpanjang.
    const words = pawWordSections.flatMap((section) => section.words)
    const longest = words
      .filter((word) => PICTURED.has(word.jp))
      .sort((a, b) => b.meaning[lang].length - a.meaning[lang].length)
      .slice(0, 4)
    const state = accountState('new')
    state.progress.units['f-u1'] = { status: 'completed' }
    state.srs.words ??= {}
    for (const word of longest) {
      state.srs.items[word.id] = { ...done }
      state.srs.words[word.id] = { ...done }
    }
    await seedAccount(page, state)
    if (lang === 'en') await page.addInitScript(() => localStorage.setItem('atum:lang', 'en'))
    for (const viewport of [
      { width: 360, height: 640 },
      { width: 375, height: 660 },
    ]) {
      await page.setViewportSize(viewport)
      await page.goto('/latihan-kata')
      let seen = 0
      for (let i = 0; i < 4; i += 1) {
        const check = page.getByRole('button', {
          name: lang === 'id' ? 'Periksa' : 'Check',
          exact: true,
        })
        await expect(check).toBeVisible()
        const front = page
          .locator('[class*="wordFront"]:not([class*="wordBack"])[aria-hidden="false"]')
          .first()
        if (await front.locator('[class*="wordEmoji"]').count()) {
          seen += 1
          await settled(page)
          const meaning = (await front.locator('[class*="wordMeaning"]').textContent())?.trim()
          expect(longest.map((word) => word.meaning[lang])).toContain(meaning)
          await expectNoHorizontalScroll(page)
          expect(
            await page.evaluate(
              () => document.documentElement.scrollHeight - document.documentElement.clientHeight,
            ),
          ).toBeLessThanOrEqual(1)
          await expect(check).toBeInViewport({ ratio: 1 })
          await page.screenshot({
            path: testInfo.outputPath(`gambar-${lang}-${viewport.width}-${seen}.png`),
          })
        }
        const choices = page
          .getByRole('group', { name: lang === 'id' ? 'Jawabanmu' : 'Your answer', exact: true })
          .getByRole('button')
        await choices.first().click()
        await check.click()
        await page
          .getByRole('button', { name: lang === 'id' ? 'Lanjut' : 'Continue', exact: true })
          .click()
      }
      expect(seen).toBeGreaterThanOrEqual(1)
    }
  })

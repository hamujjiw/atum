import { expect, test, type Page } from './base'
import { applyPreset, playUntil } from './helpers'

test('lesson vocabulary takes precedence over menu signs', async ({ page }) => {
  await applyPreset(page, /^Pelajar aktif/)
  const glossary = await page.evaluate(async () => {
    const path = '/src/services/local/contentService.ts'
    const { displayGlossary } = await import(/* @vite-ignore */ path)
    return displayGlossary.get('中')
  })
  expect(glossary).toMatchObject({ id: 'vocab:naka', kana: 'なか', meaning: 'dalam' })
})

async function startKanjiLearn(page: Page, first: string) {
  await applyPreset(page, /^Mulai kanji/)
  await page.evaluate(async (first) => {
    const contentPath = '/src/services/local/contentService.ts'
    const sessionPath = '/src/domain/kanjiSession.ts'
    const { itemsById } = await import(/* @vite-ignore */ contentPath)
    const { kanjiOrder } = await import(/* @vite-ignore */ sessionPath)
    const ordered = kanjiOrder(itemsById) as { id: string }[]
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    state.user.settings.autoAudio = false
    state.srs.items = Object.fromEntries(
      ordered
        .slice(
          0,
          ordered.findIndex(({ id }) => id === first),
        )
        .map(({ id }) => [id, { lvl: 1, due: 1, last: 1, ok: 1, ng: 0 }]),
    )
    localStorage.setItem('atum:v1', JSON.stringify(state))
  }, first)
  await page.goto('/kana')
  await page.getByRole('radio', { name: 'Kanji' }).click()
  await page.getByRole('button', { name: /^Pelajari 2 kanji/ }).click()
}

async function recordKanjiAudio(page: Page) {
  await page.evaluate(async () => {
    const path = '/src/services/index.ts'
    const { audioService } = await import(/* @vite-ignore */ path)
    const play = audioService.play
    audioService.play = (text: string) => {
      sessionStorage.setItem('test-spoken', text)
      play(text)
    }
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.buffer) sessionStorage.setItem('test-decoded-clip', 'yes')
      return start.apply(this, args)
    }
  })
}

async function expectKanjiAudio(page: Page, kana: string) {
  await page.getByRole('button', { name: 'Dengarkan', exact: true }).click()
  expect(await page.evaluate(() => sessionStorage.getItem('test-spoken'))).toBe(kana)
  await expect
    .poll(() => page.evaluate(() => sessionStorage.getItem('test-decoded-clip')))
    .toBe('yes')
}

for (const [kanji, audio] of [
  ['日', 'きょう'],
  ['月', 'らいげつ'],
] as const) {
  test(`standalone ${kanji} uses its example recording without misleading ruby`, async ({
    page,
  }) => {
    await startKanjiLearn(page, `kanji:${kanji}`)
    await playUntil(page, /^Apa arti kanji ini\?$/)
    await expect(page.locator('[data-word]').filter({ hasText: kanji }).first()).toBeVisible()
    await expect(page.locator('rt')).toHaveCount(0)
    await recordKanjiAudio(page)
    await expectKanjiAudio(page, audio)
  })
}

test('standalone 神 never offers the Kobe recording', async ({ page }) => {
  await startKanjiLearn(page, 'kanji:神')
  await playUntil(page, /^Apa arti kanji ini\?$/)
  await expect(page.getByRole('button', { name: 'dewa', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Dengarkan', exact: true })).toHaveCount(0)
})

test('standalone kanji recording coverage', async ({ page }) => {
  await applyPreset(page, /^Mulai kanji/)
  const counts = await page.evaluate(async () => {
    const contentPath = '/src/services/local/contentService.ts'
    const audioPath = '/src/services/local/audioService.ts'
    const voicePackPath = '/src/services/local/voicePack.ts'
    const promptPath = '/src/domain/kanjiMeaningAudio.ts'
    const { displayGlossary, itemList } = await import(/* @vite-ignore */ contentPath)
    const { hasRecordedVoice } = await import(/* @vite-ignore */ audioPath)
    const { ensureVoiceIndex } = await import(/* @vite-ignore */ voicePackPath)
    const { kanjiMeaningPrompt } = await import(/* @vite-ignore */ promptPath)
    await ensureVoiceIndex()
    const counts = { direct: 0, fallback: 0, silent: 0 }
    for (const item of itemList) {
      if (item.type !== 'kanji') continue
      const { audio, kana } = kanjiMeaningPrompt(
        item,
        displayGlossary.get(item.jp)?.kana,
        hasRecordedVoice,
      )
      if (!audio) counts.silent += 1
      else if (kana === null) counts.fallback += 1
      else counts.direct += 1
    }
    return counts
  })
  console.log(`Standalone kanji recordings: ${JSON.stringify(counts)}`)
  expect(counts.direct + counts.fallback + counts.silent).toBeGreaterThan(0)
  expect(counts.fallback).toBeGreaterThan(0)
  expect(counts.silent).toBeGreaterThan(0)
})

test('kanji tunggal memakai bacaan kata yang mengajarkannya (遠 とお, bukan えん)', async ({
  page,
}) => {
  await applyPreset(page, /^Mulai kanji/)
  const result = await page.evaluate(async () => {
    const content = await import(
      /* @vite-ignore */ '/src/services/local/contentService.ts' as string
    )
    const audio = await import(/* @vite-ignore */ '/src/services/local/audioService.ts' as string)
    const pack = await import(/* @vite-ignore */ '/src/services/local/voicePack.ts' as string)
    const prompt = await import(/* @vite-ignore */ '/src/domain/kanjiMeaningAudio.ts' as string)
    await pack.ensureVoiceIndex()
    const silent: string[] = []
    let taught = 0
    for (const item of content.itemList) {
      if (item.type !== 'kanji' || item.example === item.jp) continue
      const reading = prompt.taughtReading(item)
      if (!reading) continue
      taught += 1
      if (item.paw <= 168 && !audio.hasRecordedVoice(reading.word)) silent.push(item.jp)
    }
    const of = (jp: string) =>
      prompt.kanjiMeaningPrompt(
        content.itemsById[`kanji:${jp}`],
        content.displayGlossary.get(jp)?.kana,
        audio.hasRecordedVoice,
      )
    return {
      far: of('遠'),
      lone: ['遠', '大', '学', '遠い'].map((text) => content.loneKanjiReading(text) ?? null),
      sentence: content.displayGlossary.get('遠')?.kana,
      taught,
      silent,
    }
  })
  expect(result.far).toEqual({ audio: 'とおい', kana: 'とお' })
  expect(result.lone).toEqual(['とお', 'おお', null, null])
  expect(result.sentence).toBe('えん')
  expect(result.taught).toBeGreaterThan(150)
  expect(result.silent).toEqual([])
  await page.goto('/_soal?say=遠&kana=とおい&item=kanji:遠&romaji=0')
  await expect(page.locator('[data-word] rt').first()).toHaveText('とお')
})

test('one-character vocabulary uses its word reading and recording', async ({ page }) => {
  await startKanjiLearn(page, 'kanji:女')
  await playUntil(page, /^Apa arti kata ini\?$/)
  await expect(page.locator('rt')).toHaveText('おんな')
  await recordKanjiAudio(page)
  await expectKanjiAudio(page, 'おんな')
})

test('a kanji vocabulary prompt without a whole glossary entry keeps its part hints', async ({
  page,
}) => {
  await applyPreset(page, /^Mulai kanji/)
  const sample = await page.evaluate(async () => {
    const contentPath = '/src/services/local/contentService.ts'
    const hintsPath = '/src/domain/hints.ts'
    const { displayGlossary, itemList } = await import(/* @vite-ignore */ contentPath)
    const { furiganaParts, tokenize } = await import(/* @vite-ignore */ hintsPath)
    const state = JSON.parse(localStorage.getItem('atum:v1')!)
    const pick = (say: string, kana: string, kanji: string) => {
      const gloss = displayGlossary.get(kanji)
      if (!gloss?.meaning || displayGlossary.has(say)) return null
      if (tokenize(say, displayGlossary)[0]?.text !== kanji) return null
      const [firstPart] = furiganaParts(say, kana)
      if (firstPart?.text !== kanji || !firstPart.reading || firstPart.reading === gloss.kana)
        return null
      delete state.srs.items[`kanji:${kanji}`]
      localStorage.setItem('atum:v1', JSON.stringify(state))
      return { say, kana, kanji, reading: firstPart.reading, meaning: gloss.meaning }
    }
    for (const item of itemList) {
      if (item.type !== 'kanji') continue
      for (const word of item.words ?? []) {
        if (word.kana.includes('・')) continue
        const found = pick(word.jp, word.kana, item.jp)
        if (found) return found
      }
    }
    return pick('飲み比べ', 'のみくらべ', '飲')
  })
  expect(sample).not.toBeNull()
  const { say, kana, kanji, reading, meaning } = sample!
  await page.goto(
    `/_soal?${new URLSearchParams({ say, kana, item: `kanjiword:${kanji}:${say}`, romaji: '0' })}`,
  )
  await expect(page.getByRole('heading', { name: 'Apa arti kata ini?', exact: true })).toBeVisible()
  const wordPart = page.locator('[data-word] button').filter({ hasText: kanji }).first()
  await expect(wordPart.locator('rt')).toHaveText(reading)
  await wordPart.click()
  await expect(page.getByRole('tooltip')).toHaveText(meaning)
})

test('a Learn Kanji sign question shows the sign without ruby', async ({ page }) => {
  await startKanjiLearn(page, 'kanji:中')
  await playUntil(page, /^Papan ini artinya apa\?$/)
  const sign = page.locator('figure').filter({ has: page.locator('[lang="ja"]') })
  await expect(sign).toBeVisible()
  await expect(sign.locator('rt')).toHaveCount(0)
})

for (const romaji of ['always', 'never'] as const) {
  test(`shared lesson and Review exercises have no auxiliary romaji (${romaji})`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width: 375, height: 660 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await applyPreset(page, /^Pelajar aktif/)
    await page.evaluate((romaji) => {
      const state = JSON.parse(localStorage.getItem('atum:v1')!)
      Object.assign(state.user.settings, {
        autoAudio: false,
        romaji,
        romajiNotice: true,
        furigana: 'always',
      })
      state.srs.items = {}
      state.srs.words = { 'vocab:ohayou': { lvl: 4, due: 1, last: 1, ok: 8, ng: 0 } }
      localStorage.setItem('atum:v1', JSON.stringify(state))
    }, romaji)
    await page.addInitScript(() => {
      Math.random = () => 0.999
    })
    const shots = process.env.ATUM_SHOTS && info.project.name === 'webkit' && romaji === 'always'
    const reading = page.locator('ruby, rt, [lang="ja-Latn"]')
    await page.goto('/ulangan/sesi')
    const answer = page.getByRole('textbox', { name: 'Jawabanmu' })
    await expect(answer).toBeVisible()
    await expect(reading).toHaveCount(0)
    await answer.fill('ちがう')
    await page.getByRole('button', { name: 'Periksa', exact: true }).click()
    await expect(page.getByText('おはようございます', { exact: true })).toBeVisible()
    await expect(reading).toHaveCount(0)
    if (shots) await page.screenshot({ path: `${process.env.ATUM_SHOTS}/noromaji-review.png` })

    await page.goto('/pelajaran/k2-u1-l2')
    await expect(page.getByRole('button', { name: 'Lanjut', exact: true })).toBeVisible()
    while (await page.getByRole('button', { name: 'Lanjut', exact: true }).isVisible())
      await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Periksa', exact: true })).toBeVisible()
    await expect(page.locator('[lang="ja-Latn"]')).toHaveCount(0)
    await expect(
      page
        .locator('ruby')
        .filter({ hasText: /^広島ひろしま$/ })
        .locator('rt > span'),
    ).toBeVisible()
    if (shots) await page.screenshot({ path: `${process.env.ATUM_SHOTS}/noromaji-lesson.png` })

    await page.goto('/pengaturan')
    const setting = page.getByRole('switch', { name: 'Romaji kana' })
    await expect(setting).toHaveAttribute('aria-checked', String(romaji === 'always'))
    await expect(page.getByRole('switch', { name: 'Furigana' })).toHaveCount(0)
    if (shots) {
      await setting.scrollIntoViewIfNeeded()
      await page.screenshot({ path: `${process.env.ATUM_SHOTS}/noromaji-settings.png` })
    }
  })
}

test('learned kanji have no ruby in Review and only untaught Kanji tiles have ruby', async ({
  page,
}, info) => {
  await applyPreset(page, /^Pelajar aktif/)
  await page.evaluate(() => {
    const key = 'atum:v1'
    const state = JSON.parse(localStorage.getItem(key)!)
    Object.assign(state.user.settings, { autoAudio: false, romaji: 'never', furigana: 'never' })
    state.srs.items = Object.fromEntries(
      ['一', '二', '三', '四'].map((char) => [
        `kanji:${char}`,
        { lvl: 4, due: char === '一' ? 1 : Date.now() + 604800000, last: 1, ok: 4, ng: 0 },
      ]),
    )
    state.srs.words = {}
    localStorage.setItem(key, JSON.stringify(state))
  })
  await page.goto('/ulangan/sesi')
  // Kanji lvl >= 3 di reviewQuestions.ts:224-252 diacak 50/50 antara L01 (arti) dan L04 (pilih kanji).
  await expect(
    page.getByRole('heading', { name: /^(Apa arti kanji ini\?|Pilih kanjinya)$/ }),
  ).toBeVisible()
  await expect(page.locator('ruby rt')).toHaveCount(0)
  await expect(page.locator('[lang="ja-Latn"]')).toHaveCount(0)
  if (process.env.ATUM_SHOTS && info.project.name === 'webkit')
    await page.screenshot({ path: `${process.env.ATUM_SHOTS}/noromaji-kanji-review.png` })
  await page.goto('/kana')
  await page.getByRole('radio', { name: 'Kanji' }).click()
  await page.getByRole('radio', { name: 'Fukuoka', exact: true }).click()
  await expect(page.getByRole('button', { name: /^一[,、]/ }).locator('rt')).toHaveCount(0)
  await expect(page.getByRole('button', { name: /^五[,、]/ }).locator('rt > span')).toBeVisible()
  expect(
    await page
      .getByRole('button', { name: /^五[,、]/ })
      .locator('ruby')
      .evaluate((ruby) => {
        const probe = document.createElement('span')
        probe.style.color = 'var(--color-text)'
        document.body.append(probe)
        const ink = getComputedStyle(probe).color
        probe.remove()
        return [ruby, ruby.querySelector('rt')!].every(
          (node) => getComputedStyle(node).color === ink,
        )
      }),
  ).toBe(true)
})

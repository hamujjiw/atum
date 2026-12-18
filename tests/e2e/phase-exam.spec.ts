import { expect, test, type Page } from './base.ts'
import { applyPreset } from './helpers.ts'

// Ujian tahap dan kota dalam mode ujian (docs/Rancangan_Ujian_atum.md bagian 7): fase Dengar, Baca, Tulis; ujian tahap
// 4/5/3 soal, ujian kota 8/9/7 dengan total ≥ 80% serta Dengar dan Baca masing-masing ≥ 60%.

const fits = async (page: Page, where: string) => {
  const { scroll, client } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollHeight,
    client: document.documentElement.clientHeight,
  }))
  expect(scroll, `${where} muat tanpa gulir`).toBeLessThanOrEqual(client + 1)
}

const units = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('atum:v1') ?? 'null').progress.units)

async function completeCityPaws(page: Page, from: number, to: number) {
  await page.evaluate(
    ({ from, to }) => {
      const state = JSON.parse(localStorage.getItem('atum:v1') ?? '{}')
      const now = Date.now()
      for (let n = from; n <= to; n += 1) {
        state.progress.lessons[`paw-${String(n).padStart(2, '0')}:palm`] = {
          completedAt: now,
          bestAccuracy: 1,
          timesCompleted: 1,
          sessionsDone: 1,
        }
      }
      localStorage.setItem('atum:v1', JSON.stringify(state))
    },
    { from, to },
  )
}

/** Mengerjakan satu fase: pilihan pertama atau ketikan, lalu tutup fasenya. */
async function playPhase(page: Page, part: number, count: number, typed = false, started = false) {
  if (!started) await page.getByRole('button', { name: `Mulai bagian ${part}` }).click()
  for (let index = 0; index < count; index += 1) {
    await expect(page.getByText(`Soal ${index + 1}/${count}`).first()).toBeVisible()
    await fits(page, `bagian ${part} soal ${index + 1}`)
    if (typed) await page.locator('input[lang="ja"]').fill('watashihagakuseidesu')
    else await page.getByRole('group').getByRole('button').first().click()
    const last = index === count - 1
    const listening = part === 1
    await page
      .getByRole('button', {
        name: last ? (listening ? 'Selesaikan bagian' : 'Cek bagian') : 'Berikutnya',
        exact: true,
      })
      .first()
      .click()
  }
  if (part !== 1) await page.getByRole('button', { name: 'Selesaikan bagian' }).click()
  if (part < 3) await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
}

test.use({ viewport: { width: 375, height: 660 } })

test('latihan ujian tahap dari segmen Ujian: 12 soal tiga fase, ketik di Tulis, progres tidak berubah', async ({
  page,
}) => {
  await applyPreset(page, /Mulai Okayama/)
  const before = await units(page)
  await page.goto('/ulangan')
  await page.getByRole('radio', { name: 'Ujian' }).click()
  await expect(page.getByRole('heading', { name: 'Latihan ujian tahap' })).toBeVisible()
  // Daftar dikelompokkan per kota; hanya kota terakhir yang terbuka.
  await page.getByText(/^Fukuoka · \d+ ujian$/).click()
  await page.getByRole('button', { name: 'Ujian tahap 1 Fukuoka' }).click()
  await expect(page.getByText('Ujian tahap 1 Fukuoka · Latihan')).toBeVisible()
  await expect(page.getByText('4 soal · 4 menit')).toBeVisible()
  await fits(page, 'pembuka')
  await playPhase(page, 1, 4)
  await expect(page.getByText('5 soal · 5 menit')).toBeVisible()
  await playPhase(page, 2, 5)
  await expect(page.getByText('3 soal · 6 menit')).toBeVisible()
  await playPhase(page, 3, 3, true)
  await expect(page.getByRole('heading', { name: 'Hasil Ujian tahap 1 Fukuoka' })).toBeVisible()
  await fits(page, 'hasil')
  expect(await units(page)).toEqual(before)
})

test('ujian kota resmi: 8/9/7 soal, aturan tiap fase, riwayat, lalu jeda 24 jam jadi latihan', async ({
  page,
}) => {
  await applyPreset(page, /Mulai Hiroshima/)
  await completeCityPaws(page, 25, 48)
  await page.goto('/ujian-tahap/2012')
  await expect(page.getByText('8 soal · 8 menit')).toBeVisible()
  await expect(page.getByText('Latihan', { exact: false })).toHaveCount(0)
  await playPhase(page, 1, 8)
  await playPhase(page, 2, 9)
  await playPhase(page, 3, 7, true)
  await expect(page.getByRole('heading', { name: 'Hasil Ujian Hiroshima' })).toBeVisible()
  // Pilihan pertama di tiap soal dan ketikan yang sama di Tulis tidak mencapai total 80%, jadi ujian kota belum lulus.
  await expect(page.getByText('Belum lulus', { exact: true })).toBeVisible()
  await expect
    .poll(async () => (await units(page))['paw-hiroshima-ujian']?.attempts?.length ?? 0)
    .toBe(1)
  const unit = (await units(page))['paw-hiroshima-ujian']
  expect(unit.status).toBe('inProgress')
  expect(unit.attempts[0]).toMatchObject({ official: true, passed: false })
  await page.getByRole('button', { name: 'Selesai', exact: true }).click()
  await page.goto('/ujian-tahap/2012')
  await expect(page.getByText('Ujian Hiroshima · Latihan')).toBeVisible()
})

test('soal di semua ujian tahap dan kota: Dengar dan Baca kalimat utuh tanpa gloss dengan jumlah penuh, Tulis punya contoh jawaban', async ({
  page,
}) => {
  await page.goto('/')
  const problems = await page.evaluate(async () => {
    // Modul disajikan server uji Vite; jalurnya lewat variabel supaya TypeScript tidak mencarinya.
    const served = (path: string) => path
    const { voiceReady } = await import(served('/src/services/local/voicePack.ts'))
    await voiceReady
    const { phaseExam, homeCheckExam, PHASES, isExamSentence, hasGloss } = await import(
      served('/src/screens/lesson/pawExam.ts')
    )
    const { phaseTarget } = await import(served('/src/screens/exam/phaseTarget.ts'))
    const { PAW_MAP_CITIES, pawCityFinalStage } = await import(served('/src/domain/pawMap.ts'))
    const bases = { fukuoka: 1000, hiroshima: 2000, okayama: 3000 } as Record<string, number>
    const found: string[] = []
    const answerPositions = new Map<number, number>()
    let totalChoiceQuestions = 0
    for (const city of PAW_MAP_CITIES) {
      for (let id = bases[city]! + 1; id <= pawCityFinalStage(city); id += 1) {
        const target = phaseTarget(id)
        if (!target) continue
        for (let attempt = 0; attempt < 3; attempt += 1) {
          const sections = phaseExam(target.pawIds, target.kind, attempt)
          const plan = PHASES[target.kind]
          // Tes Belajar di rumah memakai kalimat yang sama aturannya: satu dengar per Paw.
          const home = homeCheckExam(target.pawIds, attempt)
          const heard = home.find((section: { id: string }) => section.id === 'dengar')
          if (heard?.questions.length !== target.pawIds.length)
            found.push(`rumah ${target.title} #${attempt}: dengar ${heard?.questions.length}`)
          for (const section of [...sections, ...home]) {
            // Tiap soal tulis punya contoh jawaban, dan contoh itu lolos penilainya sendiri (kecuali perkenalan diri
            // yang memakai tempat nama わたしは〇〇です).
            if (section.id === 'tulis') {
              for (const question of section.questions) {
                if (!question.model)
                  found.push(`${target.title} tulis tanpa contoh: ${question.id}`)
                else if (!question.model.includes('〇〇') && !question.check(question.model))
                  found.push(
                    `${target.title} contoh ${question.model} ditolak penilai ${question.id}`,
                  )
              }
              continue
            }
            if (
              sections.includes(section) &&
              section.questions.length !== plan[section.id as 'dengar' | 'baca']
            )
              found.push(
                `${target.title} #${attempt} ${section.id}: ${section.questions.length} soal`,
              )
            for (const question of section.questions) {
              const jp = question.audio?.[0]?.jp ?? question.text
              if (!isExamSentence(jp))
                found.push(`${target.title} ${section.id}: bukan kalimat "${jp}"`)
              if (hasGloss(question.choices))
                found.push(`${target.title} ${section.id}: gloss ${question.choices.join(' | ')}`)
              totalChoiceQuestions += 1
              answerPositions.set(question.answer, (answerPositions.get(question.answer) ?? 0) + 1)
            }
          }
        }
      }
    }
    const zeroShare = (answerPositions.get(0) ?? 0) / Math.max(1, totalChoiceQuestions)
    if (zeroShare > 0.45 || answerPositions.size < 3)
      found.push(
        `posisi jawaban ujian condong ke indeks 0 (${(zeroShare * 100).toFixed(1)}%, sebaran ${JSON.stringify([...answerPositions.entries()])})`,
      )
    return found
  })
  expect(problems).toEqual([])
})

test('ujian kota resmi lulus: layar hasil mode ujian, lalu perayaan kota lama', async ({
  page,
}) => {
  await applyPreset(page, /Mulai Hiroshima/)
  await completeCityPaws(page, 25, 48)
  await page.goto('/ujian-tahap/2012')
  await expect(page.getByText('8 soal · 8 menit')).toBeVisible()
  // Kunci jawaban dari set soal percobaan pertama, dihitung di halaman dengan fungsi yang sama.
  const key = await page.evaluate(async () => {
    const served = (path: string) => path
    const { phaseExam } = await import(served('/src/screens/lesson/pawExam.ts'))
    const { phaseTarget } = await import(served('/src/screens/exam/phaseTarget.ts'))
    const target = phaseTarget(2012)
    return phaseExam(target.pawIds, 'city', 0).map(
      (section: { questions: { choices: string[]; answer: number; model?: string }[] }) =>
        section.questions.map((question) => question.model ?? question.choices[question.answer]!),
    ) as string[][]
  })
  for (const [part, answers] of key.entries()) {
    await page.getByRole('button', { name: `Mulai bagian ${part + 1}` }).click()
    for (const [index, answer] of answers.entries()) {
      await expect(page.getByText(`Soal ${index + 1}/${answers.length}`).first()).toBeVisible()
      if (part === 2) await page.locator('input[lang="ja"]').fill(answer)
      else await page.getByRole('group').getByRole('button', { name: answer, exact: true }).click()
      const last = index === answers.length - 1
      await page
        .getByRole('button', {
          name: last ? (part === 0 ? 'Selesaikan bagian' : 'Cek bagian') : 'Berikutnya',
          exact: true,
        })
        .first()
        .click()
    }
    if (part !== 0) await page.getByRole('button', { name: 'Selesaikan bagian' }).click()
    if (part < 2) await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  }
  await expect(page.getByRole('heading', { name: 'Hasil Ujian Hiroshima' })).toBeVisible()
  await expect(page.getByText('Belum lulus', { exact: true })).toHaveCount(0)
  await expect
    .poll(async () => (await units(page))['paw-hiroshima-ujian']?.status)
    .toBe('completed')
  await page.getByRole('button', { name: 'Selesai', exact: true }).click()
  // Perayaan kota yang sama dengan ujian kota lama (StageExamRoute).
  await expect(page.getByRole('heading', { name: 'Hiroshima tuntas!' })).toBeVisible()
  await expect(page.getByText('24/24 benar')).toBeVisible()
  // Rincian kemampuan: semua soal Dengar (8) masuk Menyimak, termasuk kalimat baca yang diputar.
  await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  await expect(page.getByText('Menyimak')).toBeVisible()
  await expect(page.getByText('8/8')).toBeVisible()
})

test('ujian kota lulus: ambang rincian mengikuti batas bagian 60% dan tulis tanpa batas sendiri', async ({
  page,
}) => {
  await applyPreset(page, /Mulai Hiroshima/)
  await completeCityPaws(page, 25, 48)
  await page.goto('/ujian-tahap/2012')
  const key = await page.evaluate(async () => {
    const served = (path: string) => path
    const { phaseExam } = await import(served('/src/screens/lesson/pawExam.ts'))
    const { phaseTarget } = await import(served('/src/screens/exam/phaseTarget.ts'))
    const target = phaseTarget(2012)
    return phaseExam(target.pawIds, 'city', 0).map(
      (section: { questions: { choices: string[]; answer: number; model?: string }[] }) =>
        section.questions.map((question) => ({
          right: question.model ?? question.choices[question.answer]!,
          wrong: question.choices.find((_, idx) => idx !== question.answer) ?? '',
        })),
    ) as { right: string; wrong: string }[][]
  })
  for (const [part, answers] of key.entries()) {
    await page.getByRole('button', { name: `Mulai bagian ${part + 1}` }).click()
    for (const [index, entry] of answers.entries()) {
      await expect(page.getByText(`Soal ${index + 1}/${answers.length}`).first()).toBeVisible()
      // Sengaja salah 3 dari 8 di Dengar (5/8 = 62,5%): di bawah 80% tapi lulus batas bagian 60%.
      const pick = part === 0 && index < 3 ? entry.wrong : entry.right
      if (part === 2) await page.locator('input[lang="ja"]').fill(pick)
      else await page.getByRole('group').getByRole('button', { name: pick, exact: true }).click()
      const last = index === answers.length - 1
      await page
        .getByRole('button', {
          name: last ? (part === 0 ? 'Selesaikan bagian' : 'Cek bagian') : 'Berikutnya',
          exact: true,
        })
        .first()
        .click()
    }
    if (part !== 0) await page.getByRole('button', { name: 'Selesaikan bagian' }).click()
    if (part < 2) await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  }
  await page.getByRole('button', { name: 'Selesai', exact: true }).click()
  await expect(page.getByText('21/24 benar')).toBeVisible()
  await expect(page.getByText('Target 80%')).toBeVisible()
  await page.getByRole('button', { name: 'Lanjut', exact: true }).click()
  await expect(page.getByText('Target 60%')).toBeVisible()
  const listening = page.locator('[data-skill="listening"]')
  const reading = page.locator('[data-skill="reading"]')
  const sentences = page.locator('[data-skill="sentences"]')
  await expect(listening).toHaveAttribute('data-skill-cutoff', '60')
  await expect(listening).toHaveAttribute('data-skill-status', 'ok')
  await expect(reading).toHaveAttribute('data-skill-cutoff', '60')
  await expect(reading).toHaveAttribute('data-skill-status', 'ok')
  await expect(sentences).toHaveAttribute('data-skill-cutoff', 'none')
  await expect(sentences).toHaveAttribute('data-skill-status', 'neutral')
  await expect(sentences.locator('[class*="skillTick"]')).toHaveCount(0)
  await expect(listening.getByRole('progressbar')).toHaveAttribute(
    'aria-valuetext',
    /5\/8 benar.*Target 60%/,
  )
  await expect(reading.getByRole('progressbar')).toHaveAttribute(
    'aria-valuetext',
    /9\/9 benar.*Target 60%/,
  )
  await expect(sentences.getByRole('progressbar')).toHaveAttribute(
    'aria-valuetext',
    /7\/7 benar.*Tanpa batas terpisah/,
  )
})

test('Baca di 360x640: kalimat kana panjang patah di batas frasa, tidak meluber; nomor soal Dengar berbentuk pil', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 })
  await applyPreset(page, /Mulai Okayama/)
  await completeCityPaws(page, 49, 72)
  const final = await page.evaluate(async () => {
    const served = (path: string) => path
    const { pawCityFinalStage } = await import(served('/src/domain/pawMap.ts'))
    return pawCityFinalStage('okayama') as number
  })
  await page.goto(`/ujian-tahap/${final}`)
  await page.getByRole('button', { name: 'Mulai bagian 1' }).click()
  await expect(page.getByRole('banner').getByText('Soal 1/8')).toHaveCSS(
    'border-top-style',
    'solid',
  )
  await playPhase(page, 1, 8, false, true)
  await page.getByRole('button', { name: 'Mulai bagian 2' }).click()
  for (let index = 0; index < 9; index += 1) {
    const sentence = page.locator('p[lang="ja"]').first()
    await expect(sentence).toBeVisible()
    const { right, scroll, client } = await sentence.evaluate((node) => ({
      right: Math.max(
        ...[...node.querySelectorAll('span')].map((span) => span.getBoundingClientRect().right),
      ),
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }))
    expect(right, `soal Baca ${index + 1} di dalam layar`).toBeLessThanOrEqual(360)
    expect(scroll, 'tanpa gulir ke samping').toBeLessThanOrEqual(client)
    await fits(page, `Baca soal ${index + 1}`)
    await page.getByRole('group').getByRole('button').first().click()
    await page
      .getByRole('button', { name: index === 8 ? 'Cek bagian' : 'Berikutnya', exact: true })
      .first()
      .click()
  }
})

test('rolling: latihan ujian kota berganti set, tes lompat Paw mengacak bank, dan kata kilat kana diacak', async ({
  page,
}) => {
  await applyPreset(page, /Mulai Hiroshima/)
  await completeCityPaws(page, 25, 48)
  const before = await units(page)

  // Mode latihan ujian kota dibuka dua kali: set soal bergeser tanpa mengubah progress.units.
  const firstChoices = async () => {
    await page.goto('/ujian-tahap/2012?latihan=1')
    await expect(page.getByText('Ujian Hiroshima · Latihan')).toBeVisible()
    await page.getByRole('button', { name: 'Mulai bagian 1' }).click()
    await expect(page.getByText('Soal 1/8').first()).toBeVisible()
    const texts = await page.getByRole('group').getByRole('button').allInnerTexts()
    await page.goto('/belajar')
    return texts.join('|')
  }
  const run1 = await firstChoices()
  const run2 = await firstChoices()
  expect(run1).not.toBe(run2)
  expect(await units(page)).toEqual(before)

  // pawSkipExam mengambil sampel berbeda dari bank Paw tanpa kalimat ganda antara Dengar dan Baca.
  const checks = await page.evaluate(async () => {
    const served = (path: string) => path
    const { pawSkipExam } = await import(served('/src/screens/lesson/pawExam.ts'))
    const { seededRandom } = await import(served('/src/domain/shuffle.ts'))
    const { buildKanaFlashDeck } = await import(served('/src/domain/kanaSession.ts'))
    const { itemsById, kanaTable } = await import(served('/src/services/local/contentService.ts'))

    const s1 = pawSkipExam('paw-05', seededRandom('skip-1'))!
    const s2 = pawSkipExam('paw-05', seededRandom('skip-2'))!
    const s3 = pawSkipExam('paw-05', seededRandom('skip-3'))!
    const ids = (exam: { questions: { id: string }[] }) => exam.questions.map((q) => q.id).join(',')
    const sentenceOf = (q: { type: string; audioText?: string; prompt?: { jp?: string } }) =>
      q.type === 'L02' ? q.audioText : q.prompt?.jp
    const s1Sentences = s1.questions.map(sentenceOf)

    // Semua huruf hiragana dipelajari: kata pendek yang diselipkan tiap 4 soal tidak selalu mulai dari urutan sama.
    const allHira = [
      ...kanaTable.hira.gojuon,
      ...kanaTable.hira.dakuten,
      ...(kanaTable.hira.yoon ?? []),
    ]
      .flat()
      .filter((cell: { id?: string } | null) => Boolean(cell?.id))
      .map((cell: { id: string }) => [cell.id, { lvl: 3, due: 0, ok: 3, ng: 0, last: 0 }])
    const srs = Object.fromEntries(allHira)
    const wordSeqs = new Set<string>()
    for (let i = 0; i < 6; i += 1) {
      const deck = buildKanaFlashDeck(kanaTable, 'hira', srs, itemsById, () => true)
      const words = deck
        .filter((q: { prompt?: { jp?: string } }) => [...(q.prompt?.jp ?? '')].length >= 2)
        .map((q: { prompt?: { jp?: string } }) => q.prompt?.jp)
        .join(',')
      if (words) wordSeqs.add(words)
    }

    return {
      skipVariants: new Set([ids(s1), ids(s2), ids(s3)]).size,
      skipUnique: new Set(s1Sentences).size === s1Sentences.length,
      skipCount: s1.questions.length,
      wordSeqVariants: wordSeqs.size,
    }
  })

  expect(checks.skipCount).toBeGreaterThanOrEqual(4)
  expect(checks.skipUnique).toBe(true)
  expect(checks.skipVariants).toBeGreaterThanOrEqual(2)
  expect(checks.wordSeqVariants).toBeGreaterThanOrEqual(2)
})

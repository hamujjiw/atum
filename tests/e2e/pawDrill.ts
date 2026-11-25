import type { Page } from '@playwright/test'
import { meaningTiles, type PawDrill } from '../../src/domain/pawDrill'

// Teks Jepang ditampilkan per kata, jadi nama tombolnya berspasi.
const loose = (text: string) =>
  new RegExp(
    `^${[...text.replace(/\s+/g, '')]
      .map((char) => char.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('\\s*')}$`,
    'iu',
  )

/** Jawab benar soal tambahan sesi Paw. */
export async function answerDrill(page: Page, drill: PawDrill) {
  if (drill.type === 'L06') {
    const bank = page.getByRole('group', { name: 'Potongan kata' })
    for (const token of drill.jp ? meaningTiles(drill.meaning!.id) : drill.tokens!)
      await bank
        .getByRole('button', { name: loose(token) })
        .first()
        .click()
    return
  }
  const choice = drill.choices![drill.answer ?? 0]!
  const text = typeof choice === 'string' ? choice : choice.id
  await page
    .getByRole('group', { name: 'Jawabanmu' })
    .getByRole('button', { name: loose(text) })
    .click()
}

/** Tinggalkan ringkasan sesi beserta layar streak, koban, atau bagian selesai yang mungkin menyusul. */
export async function leaveSummary(page: Page) {
  const next = page.getByRole('button', { name: 'Lanjut', exact: true })
  const back = page
    .getByRole('progressbar', { name: 'Progres pelajaran' })
    .or(page.getByRole('heading', { name: /selesai!$|^Besok kita ulang\.$/ }))
  for (let round = 0; round < 6; round++) {
    await next.click()
    await page.waitForTimeout(300)
    if (await back.count()) return
  }
}

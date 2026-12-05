import type { Locator, Page } from '@playwright/test'
import { trailingMark } from '../../src/domain/layoutScale'
import { meaningTiles, type PawDrill } from '../../src/domain/pawDrill'

/**
 * Tombol di grup yang teksnya (tanpa spasi dan tanpa furigana rt, G45) sama dengan `text`. Tombol yang nonaktif
 * (ubin yang sudah dipakai) dilewati.
 */
async function buttonWithText(group: Locator, text: string) {
  const buttons = group.getByRole('button')
  // Tombol baru tampil setelah animasi atau pop kombo; ditunggu seperti klik locator biasa.
  const find = () =>
    buttons.evaluateAll(
      (elements, wanted) =>
        elements.findIndex((element) => {
          if ((element as HTMLButtonElement).disabled) return false
          const copy = element.cloneNode(true) as HTMLElement
          copy.querySelectorAll('rt').forEach((rt) => rt.remove())
          return (copy.textContent ?? '').replace(/\s+/g, '').toLowerCase() === wanted
        }),
      text.replace(/\s+/g, '').toLowerCase(),
    )
  let index = await find()
  for (let tries = 0; index < 0 && tries < 50; tries += 1) {
    await group.page().waitForTimeout(200)
    index = await find()
  }
  if (index < 0) throw new Error(`Tidak ada tombol "${text}"`)
  return buttons.nth(index)
}

/** Jawab benar soal tambahan sesi Paw. */
export async function answerDrill(page: Page, drill: PawDrill) {
  if (drill.type === 'L06') {
    const bank = page.getByRole('group', { name: 'Potongan kata' })
    const tokens = drill.jp ? meaningTiles(drill.meaning!.id) : drill.tokens!
    // Tanda akhir kalimat (？ 。 ！) tampil sendiri di ujung kalimat, bukan di ubinnya (OrderExercise).
    const end = drill.jp ? null : trailingMark([...tokens, ...(drill.distractors ?? [])])
    for (const token of tokens)
      await (
        await buttonWithText(
          bank,
          end && token === tokens[end.index] ? token.slice(0, -end.mark.length) : token,
        )
      ).click()
    return
  }
  const choice = drill.choices![drill.answer ?? 0]!
  const text = typeof choice === 'string' ? choice : choice.id
  await (await buttonWithText(page.getByRole('group', { name: 'Jawabanmu' }), text)).click()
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

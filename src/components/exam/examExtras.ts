import type { SectionScore } from '@/domain/examMode'
import { reducedMotion } from '@/lib/motion'
import { canvasToPngBlob, drawPawMark, serializeCatSvg, shareOrDownloadPng } from '@/lib/shareCard'
import { localeService } from '@/services'
import { t } from '@/strings'

/** Hitung mundur 3-2-1 sebelum waktu bagian berjalan; dilewati kalau gerak dikurangi atau di tes otomatis. */
export const COUNT_STEP_MS = 700
export const countdownWanted = () =>
  !reducedMotion() && !(typeof navigator !== 'undefined' && navigator.webdriver)

/** Kucing pengawas ujian. */
export const PROCTOR = 'ace' as const

/**
 * Kartu hasil sebagai gambar PNG 1080 x 1080 bergaya pratinjau tautan atum (langit, bukit, logo, kucingmu), tanpa
 * nama atau email. Dibagikan lewat menu bagikan perangkat, atau diunduh kalau tidak bisa.
 */
export async function shareResultCard({
  title,
  ratio,
  passed,
  scores,
  label,
  cat,
}: {
  title: string
  ratio: number
  passed: boolean
  scores: SectionScore[]
  label: (id: SectionScore['id']) => string
  cat: Element | null
}) {
  const css = getComputedStyle(document.documentElement)
  const token = (name: string) => css.getPropertyValue(name).trim()
  const font = token('--font-sans')
  const size = 1080
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const catPicture = await serializeCatSvg(cat)

  // Langit dan matahari pucat.
  const sky = ctx.createLinearGradient(0, 0, 0, size)
  sky.addColorStop(0, token('--color-primary-soft'))
  sky.addColorStop(1, token('--color-background'))
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, size, size)
  ctx.globalAlpha = 0.7
  ctx.fillStyle = token('--color-surface')
  ctx.beginPath()
  ctx.arc(930, 150, 120, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalAlpha = 1
  // Bukit dengan garis tepi, seperti gambar pratinjau tautan.
  const ridge = new Path2D()
  ridge.moveTo(0, 950)
  ridge.bezierCurveTo(420, 950, 640, 760, 1080, 700)
  const hill = new Path2D(ridge)
  hill.lineTo(1080, 1080)
  hill.lineTo(0, 1080)
  hill.closePath()
  ctx.fillStyle = token('--color-primary-soft')
  ctx.fill(hill)
  ctx.lineWidth = 6
  ctx.strokeStyle = token('--color-primary-ink')
  ctx.stroke(ridge)

  // Logo.
  drawPawMark(ctx, 72, 64, 88, token('--color-primary'))
  ctx.textAlign = 'left'
  ctx.fillStyle = token('--color-primary')
  ctx.font = `800 84px ${font}`
  ctx.fillText('atum', 178, 136)

  // Judul, cincin skor, dan hasil.
  ctx.fillStyle = token('--color-text')
  ctx.font = `800 56px ${font}`
  ctx.fillText(title, 80, 270)
  const cx0 = 230
  const cy0 = 470
  ctx.lineCap = 'round'
  ctx.lineWidth = 30
  ctx.strokeStyle = token('--color-border')
  ctx.beginPath()
  ctx.arc(cx0, cy0, 130, 0, Math.PI * 2)
  ctx.stroke()
  ctx.strokeStyle = token(passed ? '--color-success' : '--color-done')
  ctx.beginPath()
  ctx.arc(cx0, cy0, 130, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(ratio, 0.01))
  ctx.stroke()
  ctx.textAlign = 'center'
  ctx.fillStyle = token('--color-text')
  ctx.font = `800 68px ${font}`
  ctx.fillText(`${Math.round(ratio * 100)}%`, cx0, cy0 + 24)
  if (passed) {
    ctx.save()
    ctx.translate(cx0 + 150, cy0 + 90)
    ctx.rotate(-0.2)
    ctx.fillStyle = token('--color-surface')
    ctx.fillRect(-80, -50, 160, 100)
    ctx.strokeStyle = token('--hanko')
    ctx.lineWidth = 7
    ctx.strokeRect(-80, -50, 160, 100)
    ctx.fillStyle = token('--hanko')
    ctx.font = `700 60px ${token('--font-jp')}`
    ctx.fillText('合格', 0, 22)
    ctx.restore()
  }
  ctx.textAlign = 'left'
  ctx.font = `800 44px ${font}`
  ctx.fillStyle = token(passed ? '--color-success-strong' : '--color-text')
  ctx.fillText(passed ? t.exam.passed : t.exam.notPassed, 80, 700)
  ctx.font = `600 32px ${font}`
  ctx.fillStyle = token('--color-text')
  scores.forEach((score, index) => {
    ctx.fillText(`${label(score.id)}  ${score.correct}/${score.total}`, 80, 760 + index * 48)
  })

  // Kucingmu di atas bukit.
  if (catPicture) {
    const height = 400
    const width = (catPicture.width / catPicture.height) * height
    ctx.drawImage(catPicture, 880 - width / 2, 380, width, height)
  }

  ctx.font = `600 28px ${font}`
  ctx.fillStyle = token('--color-text-muted')
  ctx.fillText(
    new Date().toLocaleDateString(localeService.locale === 'id' ? 'id-ID' : 'en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
    80,
    1010,
  )
  ctx.textAlign = 'right'
  ctx.fillStyle = token('--color-primary-ink')
  ctx.font = `700 30px ${font}`
  ctx.fillText('atum.pet', 1000, 1010)

  const blob = await canvasToPngBlob(canvas)
  if (!blob) return
  await shareOrDownloadPng({
    blob,
    fileName: 'atum-hasil-ujian.png',
    title,
    fallbackOnAbort: true,
  })
}

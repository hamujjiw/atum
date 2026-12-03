import type { SectionScore } from '@/domain/examMode'
import { reducedMotion } from '@/lib/motion'
import { localeService } from '@/services'
import { t } from '@/strings'

/** Hitung mundur 3-2-1 sebelum waktu bagian berjalan; dilewati kalau gerak dikurangi atau di tes otomatis. */
export const COUNT_STEP_MS = 700
export const countdownWanted = () =>
  !reducedMotion() && !(typeof navigator !== 'undefined' && navigator.webdriver)

/** Kucing pengawas ujian. */
export const PROCTOR = 'ace' as const

/** Kartu hasil sebagai gambar PNG: dibagikan lewat menu bagikan perangkat, atau diunduh kalau tidak bisa. */
export async function shareResultCard({
  title,
  ratio,
  passed,
  scores,
  label,
}: {
  title: string
  ratio: number
  passed: boolean
  scores: SectionScore[]
  label: (id: SectionScore['id']) => string
}) {
  const css = getComputedStyle(document.documentElement)
  const token = (name: string) => css.getPropertyValue(name).trim()
  const font = token('--font-sans')
  const width = 1080
  const height = 1080
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.fillStyle = token('--color-background')
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = token('--color-surface')
  ctx.beginPath()
  ctx.roundRect(80, 80, width - 160, height - 160, 56)
  ctx.fill()
  ctx.textAlign = 'center'
  ctx.fillStyle = token('--color-primary')
  ctx.font = `800 52px ${font}`
  ctx.fillText('atum', width / 2, 190)
  ctx.fillStyle = token('--color-text')
  ctx.font = `800 64px ${font}`
  ctx.fillText(title, width / 2, 290)
  // Cincin skor.
  const cx0 = width / 2
  const cy0 = 470
  ctx.lineWidth = 34
  ctx.strokeStyle = token('--color-border')
  ctx.beginPath()
  ctx.arc(cx0, cy0, 130, 0, Math.PI * 2)
  ctx.stroke()
  ctx.strokeStyle = token(passed ? '--color-success' : '--color-done')
  ctx.beginPath()
  ctx.arc(cx0, cy0, 130, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio)
  ctx.stroke()
  ctx.fillStyle = token('--color-text')
  ctx.font = `800 68px ${font}`
  ctx.fillText(`${Math.round(ratio * 100)}%`, cx0, cy0 + 24)
  ctx.font = `700 44px ${font}`
  ctx.fillStyle = token(passed ? '--color-success-strong' : '--color-text-muted')
  ctx.fillText(passed ? t.exam.passed : t.exam.notPassed, width / 2, 690)
  ctx.font = `600 36px ${font}`
  ctx.fillStyle = token('--color-text')
  scores.forEach((score, index) => {
    ctx.fillText(`${label(score.id)}  ${score.correct}/${score.total}`, width / 2, 780 + index * 56)
  })
  if (passed) {
    ctx.save()
    ctx.translate(820, 400)
    ctx.rotate(-0.2)
    ctx.strokeStyle = token('--hanko')
    ctx.fillStyle = token('--hanko')
    ctx.lineWidth = 8
    ctx.strokeRect(-90, -60, 180, 120)
    ctx.font = `700 72px ${token('--font-jp')}`
    ctx.fillText('合格', 0, 26)
    ctx.restore()
  }
  ctx.font = `600 28px ${font}`
  ctx.fillStyle = token('--color-text-muted')
  ctx.fillText(
    new Date().toLocaleDateString(localeService.locale === 'id' ? 'id-ID' : 'en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
    width / 2,
    height - 120,
  )
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) return
  const file = new File([blob], 'atum-simulasi-n5.png', { type: 'image/png' })
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title })
      return
    } catch {
      // Dibatalkan pengguna atau ditolak browser: jatuh ke unduhan.
    }
  }
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

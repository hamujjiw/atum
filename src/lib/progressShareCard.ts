import type { ItemTier } from '@/domain/closet'
import {
  fitShareTitle,
  SHARE_CARD_DIMENSIONS,
  type ShareCardSize,
  type ShareCardVariant,
} from '@/domain/shareProgress'
import { formatNumber } from '@/strings'
import {
  canvasToPngBlob,
  drawBlocksMark,
  drawCardsMark,
  drawPawMark,
  drawRoundedRect,
  drawSparkle,
  serializeCatSvg,
} from './shareCard'

export interface ProgressShareCardInput {
  variant: ShareCardVariant
  size: ShareCardSize
  catSvg: Element | null
  ownerName?: string | null
  catName: string
  streak: number
  streakText: string
  streakShortLabel: string
  progressText: string
  level: string | null
  wordsCount: number
  kanjiCount: number
  wordsLabel: string
  kanjiLabel: string
  costumeName: string | null
  costumeTier: ItemTier | null
  costumeTierLabel: string | null
}

interface Palette {
  fontSans: string
  fontStack: string
  primary: string
  primaryInk: string
  primarySoft: string
  primaryFaint: string
  primaryBorder: string
  accent: string
  accentSoft: string
  done: string
  doneSoft: string
  doneText: string
  doneBorder: string
  bg: string
  bg2: string
  surface: string
  text: string
  text2: string
  textMuted: string
  border: string
  borderStrong: string
  onColor: string
  streak: string
  streakSoft: string
  streakLight: string
  streakText: string
  tierInk: string
  tierBg: (tier: ItemTier) => string
  tierRing: (tier: ItemTier) => string
}

function readPalette(): Palette {
  const css = getComputedStyle(document.documentElement)
  const token = (name: string) => css.getPropertyValue(name).trim()
  const fontSans = token('--font-sans')
  const fontJp = token('--font-jp')
  const fontStack = fontJp ? `${fontSans}, ${fontJp}` : fontSans

  return {
    fontSans,
    fontStack,
    primary: token('--color-primary'),
    primaryInk: token('--color-primary-ink'),
    primarySoft: token('--color-primary-soft'),
    primaryFaint: token('--color-primary-faint'),
    primaryBorder: token('--color-primary-border'),
    accent: token('--color-accent'),
    accentSoft: token('--color-accent-soft'),
    done: token('--color-done'),
    doneSoft: token('--color-done-soft'),
    doneText: token('--color-done-text'),
    doneBorder: token('--color-done-border'),
    bg: token('--color-background'),
    bg2: token('--color-background-2'),
    surface: token('--color-surface'),
    text: token('--color-text'),
    text2: token('--color-text-2'),
    textMuted: token('--color-text-muted'),
    border: token('--color-border'),
    borderStrong: token('--color-border-strong'),
    onColor: token('--color-on-color'),
    streak: token('--color-streak'),
    streakSoft: token('--color-streak-soft'),
    streakLight: token('--color-streak-light'),
    streakText: token('--color-streak-text'),
    tierInk: token('--tier-ink'),
    tierBg: (tier) => {
      if (tier === 'spesial') return token('--tier-spesial-bg')
      if (tier === 'langka') return token('--tier-langka-bg')
      if (tier === 'legendaris') return token('--tier-legendaris-bg')
      if (tier === 'eksklusif') return token('--color-done-edge')
      return token('--color-primary')
    },
    tierRing: (tier) => {
      if (tier === 'langka') return token('--color-accent')
      if (tier === 'legendaris') return token('--tier-legendaris-border')
      if (tier === 'eksklusif') return token('--color-done')
      return token('--color-primary-border')
    },
  }
}

function fitFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  startSize: number,
  minSize: number,
  weight: number,
  font: string,
): number {
  let size = startSize
  while (size > minSize) {
    ctx.font = `${weight} ${size}px ${font}`
    if (ctx.measureText(text).width <= maxWidth) return size
    size -= 2
  }
  return minSize
}

/** Gambar judul nama kucing atau "Nama & Kucing" dalam satu baris terpusat (Opsi 1) dengan batas lebar aman. */
function drawTitleName(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y: number,
  maxWidth: number,
  startSize: number,
  minSize: number,
  catName: string,
  ownerName: string | null | undefined,
  p: Palette,
) {
  const fitted = fitShareTitle({
    catName,
    ownerName,
    maxWidth,
    startSize,
    minSize,
    measureAt: (size, sample) => {
      ctx.font = `800 ${size}px ${p.fontStack}`
      return ctx.measureText(sample).width
    },
  })

  ctx.textBaseline = 'alphabetic'
  ctx.font = `800 ${fitted.fontSize}px ${p.fontStack}`

  if (!fitted.ownerText) {
    ctx.textAlign = 'center'
    ctx.fillStyle = p.text
    ctx.fillText(fitted.catText, cx, y)
    return
  }

  const ownerW = ctx.measureText(fitted.ownerText).width
  const sepW = ctx.measureText(fitted.sep).width
  const catW = ctx.measureText(fitted.catText).width
  const startX = cx - (ownerW + sepW + catW) / 2

  ctx.textAlign = 'left'
  ctx.fillStyle = p.text
  ctx.fillText(fitted.ownerText, startX, y)
  ctx.fillStyle = p.primaryInk
  ctx.fillText(fitted.sep, startX + ownerW, y)
  ctx.fillStyle = p.text
  ctx.fillText(fitted.catText, startX + ownerW + sepW, y)
}

function drawFooter(ctx: CanvasRenderingContext2D, width: number, isStory: boolean, p: Palette) {
  const cx = width / 2
  const cy = isStory ? 1726 : 972
  const pillW = isStory ? 620 : 500
  const pillH = isStory ? 114 : 88
  const edge = isStory ? 8 : 6
  const x = cx - pillW / 2
  const y = cy - pillH / 2

  // Pil mochi putih dengan ikon aplikasi biru atum dan kapsul atum.pet (Opsi A).
  drawRoundedRect(ctx, x, y + edge, pillW, pillH, pillH / 2)
  ctx.fillStyle = p.primaryBorder
  ctx.fill()

  drawRoundedRect(ctx, x, y, pillW, pillH, pillH / 2)
  ctx.fillStyle = p.surface
  ctx.fill()
  ctx.lineWidth = isStory ? 4 : 3.5
  ctx.strokeStyle = p.primaryBorder
  ctx.stroke()

  const pad = isStory ? 22 : 18
  const badgeR = isStory ? 36 : 28
  const pawSize = isStory ? 44 : 34
  const bx = x + pad + badgeR
  ctx.fillStyle = p.primary
  ctx.beginPath()
  ctx.arc(bx, cy, badgeR, 0, Math.PI * 2)
  ctx.fill()
  drawPawMark(ctx, bx - pawSize / 2, cy - pawSize / 2, pawSize, p.onColor)

  const brandGap = isStory ? 18 : 14
  const brandSize = isStory ? 50 : 40
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = p.primary
  ctx.font = `800 ${brandSize}px ${p.fontSans}`
  ctx.fillText('atum', bx + badgeR + brandGap, cy + 1)
  const atumEnd = bx + badgeR + brandGap + ctx.measureText('atum').width

  const divX = atumEnd + (isStory ? 28 : 22)
  const divHalf = isStory ? 26 : 20
  ctx.strokeStyle = p.borderStrong
  ctx.lineWidth = isStory ? 3 : 2.5
  ctx.beginPath()
  ctx.moveTo(divX, cy - divHalf)
  ctx.lineTo(divX, cy + divHalf)
  ctx.stroke()

  const urlX = divX + (isStory ? 26 : 20)
  const urlPillW = x + pillW - pad - urlX
  const urlPillH = isStory ? 66 : 52
  drawRoundedRect(ctx, urlX, cy - urlPillH / 2, urlPillW, urlPillH, urlPillH / 2)
  ctx.fillStyle = p.primarySoft
  ctx.fill()

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = p.primaryInk
  ctx.font = `800 ${isStory ? 34 : 28}px ${p.fontSans}`
  ctx.fillText('atum.pet', urlX + urlPillW / 2, cy + 1)
}

function drawHills(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  backY: number,
  frontY: number,
  backColor: string,
  frontColor: string,
  ridgeColor: string,
) {
  ctx.save()
  ctx.fillStyle = backColor
  ctx.globalAlpha = 0.84
  ctx.beginPath()
  ctx.moveTo(0, backY + 38)
  ctx.bezierCurveTo(width * 0.28, backY - 68, width * 0.68, backY + 86, width, backY - 22)
  ctx.lineTo(width, height)
  ctx.lineTo(0, height)
  ctx.closePath()
  ctx.fill()

  const ridge = new Path2D()
  ridge.moveTo(0, frontY + 24)
  ridge.bezierCurveTo(width * 0.34, frontY + 88, width * 0.64, frontY - 64, width, frontY - 12)
  const hill = new Path2D(ridge)
  hill.lineTo(width, height)
  hill.lineTo(0, height)
  hill.closePath()
  ctx.globalAlpha = 0.92
  ctx.fillStyle = frontColor
  ctx.fill(hill)
  ctx.globalAlpha = 0.28
  ctx.lineWidth = 4
  ctx.strokeStyle = ridgeColor
  ctx.stroke(ridge)
  ctx.restore()
}

function drawMochiBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  p: Palette,
  edgeDepth = 10,
) {
  drawRoundedRect(ctx, x, y + edgeDepth, w, h, r)
  ctx.fillStyle = p.borderStrong
  ctx.fill()

  drawRoundedRect(ctx, x, y, w, h, r)
  ctx.fillStyle = p.surface
  ctx.fill()
  ctx.lineWidth = 4
  ctx.strokeStyle = p.borderStrong
  ctx.stroke()
}

function drawCatInHalo(
  ctx: CanvasRenderingContext2D,
  catPicture: HTMLImageElement | null,
  cx: number,
  cy: number,
  haloR: number,
  maxBox: number,
  ringColor: string,
  p: Palette,
  yOffset = 10,
) {
  ctx.save()
  ctx.fillStyle = p.surface
  ctx.globalAlpha = 0.88
  ctx.beginPath()
  ctx.arc(cx, cy, haloR, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalAlpha = 0.38
  ctx.strokeStyle = ringColor
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.arc(cx, cy, haloR + 18, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()

  if (catPicture && catPicture.width > 0 && catPicture.height > 0) {
    const scale = Math.min(maxBox / catPicture.width, maxBox / catPicture.height)
    const drawW = catPicture.width * scale
    const drawH = catPicture.height * scale
    ctx.drawImage(catPicture, cx - drawW / 2, cy - drawH / 2 + yOffset, drawW, drawH)
  }
}

/** 1. Kartu Profil Belajar: kucing + level/kota/Paw + 3 statistik inti Profil (Streak Paw, Kata, Kanji). */
function renderProfileCard(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  isStory: boolean,
  catPicture: HTMLImageElement | null,
  input: ProgressShareCardInput,
  p: Palette,
) {
  const cx = width / 2
  const sky = ctx.createLinearGradient(0, 0, 0, height)
  sky.addColorStop(0, p.primarySoft)
  sky.addColorStop(0.56, p.bg)
  sky.addColorStop(1, p.bg2)
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, width, height)

  // Bintik mizutama halus.
  ctx.save()
  ctx.fillStyle = p.primaryBorder
  ctx.globalAlpha = 0.22
  const dots: readonly [number, number, number][] = isStory
    ? [
        [136, 220, 24],
        [204, 170, 11],
        [936, 250, 30],
        [870, 318, 13],
      ]
    : [
        [124, 122, 22],
        [182, 84, 10],
        [950, 138, 26],
        [892, 198, 12],
      ]
  for (const [dx, dy, r] of dots) {
    ctx.beginPath()
    ctx.arc(dx, dy, r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()

  drawHills(
    ctx,
    width,
    height,
    isStory ? 1440 : 776,
    isStory ? 1524 : 836,
    p.primaryFaint,
    p.primarySoft,
    p.primaryInk,
  )

  drawCatInHalo(
    ctx,
    catPicture,
    cx,
    isStory ? 570 : 292,
    isStory ? 286 : 186,
    isStory ? 556 : 364,
    p.primaryBorder,
    p,
    isStory ? 10 : 6,
  )

  // Nama pengguna + kucing (atau nama kucing saja untuk tamu / saat saklar nama dimatikan).
  drawTitleName(
    ctx,
    cx,
    isStory ? 956 : 548,
    width - 140,
    isStory ? 72 : 52,
    30,
    input.catName,
    input.ownerName,
    p,
  )

  // Kartu Profil Mochi: baris level/kota + 3 kolom statistik (Streak Paw oranye, Kata, Kanji).
  const cardW = isStory ? 896 : 920
  const cardH = isStory ? 416 : 264
  const cardX = (width - cardW) / 2
  const cardY = isStory ? 1020 : 592
  drawMochiBox(ctx, cardX, cardY, cardW, cardH, isStory ? 44 : 36, p, isStory ? 10 : 8)

  // Baris atas: badge level (bila ada) + nama kota/Paw (atau Kana).
  const topRowY = cardY + (isStory ? 80 : 58)
  const levelText = input.level
  const progFontSize = fitFontSize(
    ctx,
    input.progressText,
    cardW - (levelText ? 260 : 140),
    isStory ? 42 : 34,
    24,
    800,
    p.fontStack,
  )
  ctx.font = `800 ${progFontSize}px ${p.fontStack}`
  const progW = ctx.measureText(input.progressText).width
  const levelPillW = levelText ? (isStory ? 106 : 86) : 0
  const levelPillH = isStory ? 56 : 44
  const levelGap = levelText ? (isStory ? 20 : 16) : 0
  const pawMarkSize = levelText ? 0 : isStory ? 38 : 30
  const pawGap = levelText ? 0 : 14
  const rowTotalW = levelPillW + levelGap + pawMarkSize + pawGap + progW
  let rx = cx - rowTotalW / 2

  if (levelText) {
    drawRoundedRect(ctx, rx, topRowY - levelPillH / 2, levelPillW, levelPillH, levelPillH / 2)
    ctx.fillStyle = p.doneSoft
    ctx.fill()
    ctx.lineWidth = 3
    ctx.strokeStyle = p.doneBorder
    ctx.stroke()
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = p.doneText
    ctx.font = `800 ${isStory ? 30 : 24}px ${p.fontSans}`
    ctx.fillText(levelText, rx + levelPillW / 2, topRowY + 1)
    rx += levelPillW + levelGap
  } else {
    drawPawMark(ctx, rx, topRowY - pawMarkSize / 2 - 2, pawMarkSize, p.primary)
    rx += pawMarkSize + pawGap
  }

  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = p.text
  ctx.font = `800 ${progFontSize}px ${p.fontStack}`
  ctx.fillText(input.progressText, rx, topRowY + 1)

  // Garis pemisah halus.
  const divY = cardY + (isStory ? 152 : 108)
  ctx.strokeStyle = p.border
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(cardX + 44, divY)
  ctx.lineTo(cardX + cardW - 44, divY)
  ctx.stroke()

  // 3 kolom statistik: Streak (Paw oranye), Kata, Kanji.
  const stats = [
    {
      kind: 'streak' as const,
      value: formatNumber(input.streak),
      label: input.streakShortLabel,
      color: p.streak,
      valColor: p.streakText,
      bg: p.streakSoft,
    },
    {
      kind: 'words' as const,
      value: formatNumber(input.wordsCount),
      label: input.wordsLabel,
      color: p.primary,
      valColor: p.text,
      bg: p.primaryFaint,
    },
    {
      kind: 'kanji' as const,
      value: formatNumber(input.kanjiCount),
      label: input.kanjiLabel,
      color: p.accent,
      valColor: p.text,
      bg: p.accentSoft,
    },
  ]

  const padX = isStory ? 40 : 34
  const colGap = isStory ? 24 : 20
  const colW = (cardW - padX * 2 - colGap * 2) / 3
  const colY = divY + (isStory ? 30 : 18)
  const colH = cardY + cardH - colY - (isStory ? 36 : 20)

  stats.forEach((stat, index) => {
    const sx = cardX + padX + index * (colW + colGap)
    const scx = sx + colW / 2
    drawRoundedRect(ctx, sx, colY, colW, colH, isStory ? 28 : 22)
    ctx.fillStyle = stat.bg
    ctx.fill()

    const iconSize = isStory ? 44 : 30
    const iconY = colY + (isStory ? 28 : 14)
    if (stat.kind === 'streak') {
      drawPawMark(ctx, scx - iconSize / 2, iconY, iconSize, stat.color)
    } else if (stat.kind === 'words') {
      drawCardsMark(ctx, scx - iconSize / 2, iconY, iconSize, stat.color)
    } else {
      drawBlocksMark(ctx, scx - iconSize / 2, iconY, iconSize, stat.color)
    }

    const valSize = fitFontSize(ctx, stat.value, colW - 24, isStory ? 54 : 36, 24, 800, p.fontSans)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = stat.valColor
    ctx.font = `800 ${valSize}px ${p.fontSans}`
    ctx.fillText(stat.value, scx, colY + (isStory ? 114 : 66))

    ctx.fillStyle = p.textMuted
    ctx.font = `700 ${isStory ? 26 : 20}px ${p.fontStack}`
    ctx.fillText(stat.label, scx, colY + (isStory ? 164 : 98))
  })

  drawFooter(ctx, width, isStory, p)
}

/** 2. Kartu Milestone Streak: panggung perayaan hangat dengan angka streak raksasa + Paw oranye khas atum. */
function renderStreakCard(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  isStory: boolean,
  catPicture: HTMLImageElement | null,
  input: ProgressShareCardInput,
  p: Palette,
) {
  const cx = width / 2
  const sky = ctx.createLinearGradient(0, 0, 0, height)
  sky.addColorStop(0, p.streakSoft)
  sky.addColorStop(0.48, p.bg)
  sky.addColorStop(1, p.bg2)
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, width, height)

  // Kilau perayaan hangat.
  const sparkles: readonly [number, number, number, string][] = isStory
    ? [
        [164, 280, 26, p.done],
        [912, 330, 30, p.streak],
        [208, 690, 18, p.streakLight],
        [890, 740, 22, p.done],
        [152, 1200, 16, p.done],
        [936, 1140, 20, p.streakLight],
      ]
    : [
        [136, 152, 24, p.done],
        [944, 172, 26, p.streak],
        [176, 620, 18, p.streakLight],
        [914, 608, 20, p.done],
      ]
  for (const [sx, sy, sr, sc] of sparkles) {
    drawSparkle(ctx, sx, sy, sr, sc, 0.72)
  }

  drawHills(
    ctx,
    width,
    height,
    isStory ? 1440 : 776,
    isStory ? 1524 : 836,
    p.doneSoft,
    p.streakSoft,
    p.streak,
  )

  if (isStory) {
    // Hero streak besar di atas: Paw oranye + angka raksasa + "hari beruntun".
    const numStr = formatNumber(input.streak)
    const pawHeroSize = 112
    ctx.font = `800 144px ${p.fontSans}`
    const numW = ctx.measureText(numStr).width
    const heroGap = 24
    const heroTotalW = pawHeroSize + heroGap + numW
    const hx = cx - heroTotalW / 2
    const hy = 316

    drawPawMark(ctx, hx, hy - pawHeroSize / 2 - 4, pawHeroSize, p.streak)
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = p.streakText
    ctx.font = `800 144px ${p.fontSans}`
    ctx.fillText(numStr, hx + pawHeroSize + heroGap, hy + 4)

    ctx.textAlign = 'center'
    ctx.textBaseline = 'alphabetic'
    ctx.fillStyle = p.text
    ctx.font = `800 50px ${p.fontStack}`
    ctx.fillText(input.streakText, cx, 444)

    // Kucing bersorak di panggung halo hangat.
    drawCatInHalo(ctx, catPicture, cx, 854, 304, 594, p.streakLight, p, 12)

    // Nama pengguna + kucing, lalu pil lokasi ringkas di bawah.
    drawTitleName(ctx, cx, 1264, width - 140, 70, 30, input.catName, input.ownerName, p)

    // Pil lokasi/Paw bersih.
    const pillH = 98
    const pawSm = 36
    const progSize = fitFontSize(ctx, input.progressText, 680, 38, 26, 800, p.fontStack)
    ctx.font = `800 ${progSize}px ${p.fontStack}`
    const progW = ctx.measureText(input.progressText).width
    const pillW = Math.min(820, Math.max(360, pawSm + 16 + progW + 96))
    const pillX = cx - pillW / 2
    const pillY = 1316
    drawMochiBox(ctx, pillX, pillY, pillW, pillH, pillH / 2, p, 8)

    const innerW = pawSm + 16 + progW
    const px = cx - innerW / 2
    const py = pillY + pillH / 2
    drawPawMark(ctx, px, py - pawSm / 2 - 2, pawSm, p.primary)
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = p.text
    ctx.fillText(input.progressText, px + pawSm + 16, py + 1)
  } else {
    // Feed 1080 x 1080: 2 sisi harmonis di atas (kucing di kiri + angka streak besar di kanan) atau vertikal rapi.
    // Vertikal terpusat tetap paling simetris untuk avatar IG/WA: angka streak menonjol di kartu + kucing besar di atas.
    drawCatInHalo(ctx, catPicture, cx, 314, 212, 412, p.streakLight, p, 8)

    drawTitleName(ctx, cx, 594, width - 140, 52, 28, input.catName, input.ownerName, p)

    // Kartu highlight streak besar.
    const boxW = 860
    const boxH = 198
    const boxX = (width - boxW) / 2
    const boxY = 634
    drawMochiBox(ctx, boxX, boxY, boxW, boxH, 38, p, 8)

    const numStr = formatNumber(input.streak)
    const pawSz = 64
    ctx.font = `800 76px ${p.fontSans}`
    const numW = ctx.measureText(numStr).width
    const lblSize = fitFontSize(
      ctx,
      input.streakText,
      boxW - pawSz - numW - 140,
      42,
      26,
      800,
      p.fontStack,
    )
    ctx.font = `800 ${lblSize}px ${p.fontStack}`
    const lblW = ctx.measureText(input.streakText).width
    const rowW = pawSz + 18 + numW + 18 + lblW
    const sx = cx - rowW / 2
    const sy = boxY + 68

    drawPawMark(ctx, sx, sy - pawSz / 2 - 2, pawSz, p.streak)
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = p.streakText
    ctx.font = `800 76px ${p.fontSans}`
    ctx.fillText(numStr, sx + pawSz + 18, sy + 2)
    ctx.fillStyle = p.text
    ctx.font = `800 ${lblSize}px ${p.fontStack}`
    ctx.fillText(input.streakText, sx + pawSz + 18 + numW + 18, sy + 4)

    // Baris kota/Paw tenang di bawahnya.
    const pawSm = 30
    const progSize = fitFontSize(ctx, input.progressText, boxW - 140, 32, 22, 700, p.fontStack)
    ctx.font = `700 ${progSize}px ${p.fontStack}`
    const progW = ctx.measureText(input.progressText).width
    const px = cx - (pawSm + 12 + progW) / 2
    const py = boxY + 148
    drawPawMark(ctx, px, py - pawSm / 2 - 2, pawSm, p.primary)
    ctx.fillStyle = p.text2
    ctx.fillText(input.progressText, px + pawSm + 12, py + 1)
  }

  drawFooter(ctx, width, isStory, p)
}

/** 3. Kartu Pamer Kostum (dari Lemari): panggung sorotan bertingkat kelangkaan + kucing ekstra besar. */
function renderCostumeCard(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  isStory: boolean,
  catPicture: HTMLImageElement | null,
  input: ProgressShareCardInput,
  p: Palette,
) {
  const cx = width / 2
  const tier = input.costumeTier
  const topTint =
    tier === 'langka'
      ? p.accentSoft
      : tier === 'legendaris' || tier === 'eksklusif'
        ? p.doneSoft
        : p.primarySoft
  const accentColor = tier ? p.tierRing(tier) : p.primaryBorder

  const sky = ctx.createLinearGradient(0, 0, 0, height)
  sky.addColorStop(0, topTint)
  sky.addColorStop(0.55, p.bg)
  sky.addColorStop(1, p.bg2)
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, width, height)

  // Sorotan panggung lembut di belakang kucing.
  const stageCy = isStory ? 690 : 374
  const spotGrad = ctx.createRadialGradient(
    cx,
    stageCy,
    isStory ? 60 : 40,
    cx,
    stageCy,
    isStory ? 540 : 380,
  )
  spotGrad.addColorStop(0, p.surface)
  spotGrad.addColorStop(0.62, topTint)
  spotGrad.addColorStop(1, p.bg)
  ctx.save()
  ctx.globalAlpha = 0.72
  ctx.fillStyle = spotGrad
  ctx.fillRect(0, 0, width, height)
  ctx.restore()

  // Kilau panggung halus.
  const sparkles: readonly [number, number, number][] = isStory
    ? [
        [156, 324, 28],
        [922, 368, 24],
        [182, 1020, 20],
        [902, 972, 26],
      ]
    : [
        [140, 160, 24],
        [936, 186, 22],
        [164, 588, 18],
        [920, 560, 22],
      ]
  for (const [sx, sy, sr] of sparkles) {
    drawSparkle(ctx, sx, sy, sr, accentColor, 0.75)
  }

  drawHills(
    ctx,
    width,
    height,
    isStory ? 1450 : 790,
    isStory ? 1532 : 848,
    p.bg2,
    topTint,
    accentColor,
  )

  // Kucing JAUH LEBIH BESAR sebagai bintang panggung utama.
  drawCatInHalo(
    ctx,
    catPicture,
    cx,
    stageCy,
    isStory ? 356 : 246,
    isStory ? 696 : 482,
    accentColor,
    p,
    isStory ? 14 : 10,
  )

  // Nama kucing.
  const nameY = isStory ? 1172 : 694
  const nameSize = fitFontSize(
    ctx,
    input.catName,
    width - 160,
    isStory ? 76 : 56,
    36,
    800,
    p.fontStack,
  )
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = p.text
  ctx.font = `800 ${nameSize}px ${p.fontStack}`
  ctx.fillText(input.catName, cx, nameY)

  // Kapsul kostum + badge kelangkaan (atau info ringkas bila tanpa kostum).
  const pillY = isStory ? 1236 : 738
  const pillH = isStory ? 118 : 96
  if (input.costumeName && tier && input.costumeTierLabel) {
    const tierFontSize = isStory ? 28 : 24
    ctx.font = `800 ${tierFontSize}px ${p.fontStack}`
    const tierTextW = ctx.measureText(input.costumeTierLabel).width
    const tierPadX = isStory ? 28 : 22
    const tierPillW = tierTextW + tierPadX * 2
    const tierPillH = isStory ? 56 : 46

    const cNameSize = fitFontSize(
      ctx,
      input.costumeName,
      width - 260 - tierPillW,
      isStory ? 46 : 36,
      26,
      800,
      p.fontStack,
    )
    ctx.font = `800 ${cNameSize}px ${p.fontStack}`
    const cNameW = ctx.measureText(input.costumeName).width
    const innerGap = isStory ? 22 : 16
    const pillW = Math.min(880, Math.max(420, cNameW + innerGap + tierPillW + 96))
    const pillX = cx - pillW / 2

    drawMochiBox(ctx, pillX, pillY, pillW, pillH, pillH / 2, p, isStory ? 10 : 8)

    const contentW = cNameW + innerGap + tierPillW
    const startX = cx - contentW / 2
    const midY = pillY + pillH / 2

    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = p.text
    ctx.font = `800 ${cNameSize}px ${p.fontStack}`
    ctx.fillText(input.costumeName, startX, midY + 1)

    const tx = startX + cNameW + innerGap
    drawRoundedRect(ctx, tx, midY - tierPillH / 2, tierPillW, tierPillH, tierPillH / 2)
    ctx.fillStyle = p.tierBg(tier)
    ctx.fill()
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = p.tierInk
    ctx.font = `800 ${tierFontSize}px ${p.fontStack}`
    ctx.fillText(input.costumeTierLabel, tx + tierPillW / 2, midY + 1)
  } else {
    // Kucing tanpa kostum: tampilkan pil ringkas kota/Paw.
    const pawSm = isStory ? 36 : 30
    const progSize = fitFontSize(
      ctx,
      input.progressText,
      680,
      isStory ? 40 : 32,
      24,
      800,
      p.fontStack,
    )
    ctx.font = `800 ${progSize}px ${p.fontStack}`
    const progW = ctx.measureText(input.progressText).width
    const pillW = Math.min(820, Math.max(360, pawSm + 16 + progW + 96))
    const pillX = cx - pillW / 2
    drawMochiBox(ctx, pillX, pillY, pillW, pillH, pillH / 2, p, isStory ? 10 : 8)

    const px = cx - (pawSm + 16 + progW) / 2
    const midY = pillY + pillH / 2
    drawPawMark(ctx, px, midY - pawSm / 2 - 2, pawSm, p.primary)
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = p.text
    ctx.fillText(input.progressText, px + pawSm + 16, midY + 1)
  }

  drawFooter(ctx, width, isStory, p)
}

/**
 * Gambar kartu Bagikan ke kanvas (1080 x 1920 untuk Story, 1080 x 1080 untuk Feed).
 * Tiga tampilan berbeda sesuai konteks: `profile` (Profil), `streak` (Milestone Streak), dan `costume` (Lemari Kostum).
 */
export async function renderProgressShareCard(
  input: ProgressShareCardInput,
): Promise<{ canvas: HTMLCanvasElement; blob: Blob | null }> {
  if (document.fonts?.ready) {
    await document.fonts.ready
  }

  const p = readPalette()
  const { width, height } = SHARE_CARD_DIMENSIONS[input.size]
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return { canvas, blob: null }

  const isStory = input.size === 'story'
  const catPicture = await serializeCatSvg(input.catSvg, isStory ? 960 : 760)

  if (input.variant === 'streak') {
    renderStreakCard(ctx, width, height, isStory, catPicture, input, p)
  } else if (input.variant === 'costume') {
    renderCostumeCard(ctx, width, height, isStory, catPicture, input, p)
  } else {
    renderProfileCard(ctx, width, height, isStory, catPicture, input, p)
  }

  const blob = await canvasToPngBlob(canvas)
  return { canvas, blob }
}

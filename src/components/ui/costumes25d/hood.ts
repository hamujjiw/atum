import { f, INK, RL } from './helpers'
import type { Costume25DContext } from './types'

interface HoodPaint {
  /** Isian tudung, misalnya `url(#...)`. */
  fill: string
  /** Bagian dalam tudung di sekeliling muka. */
  lining: string
  /** Garis jahit pudar di bibir tudung. */
  seam: string
  /** Tinggi puncak dan lebar tambahan dari kepala. */
  top?: number
  grow?: number
  wobble?: number
}

/** Tudung bulat yang membungkus kepala dan membuka di muka; dipakai kostum event yang kepalanya bukan topi. */
export function roundHood(ctx: Costume25DContext, paint: HoodPaint) {
  const { s, hCx, headRx, hBot, headYOff, headScaleX, pitchPx, hatLagY, makeHeadPath } = ctx
  const wobble = paint.wobble ?? 0
  const hx = hCx
  const hy = 121 + headYOff + pitchPx * 0.25
  const rx = headRx + (paint.grow ?? 16) + wobble * 0.6
  const top = (paint.top ?? 90) - wobble
  const ball = `M${f(hx - rx)} ${f(hy + 4)} C${f(hx - rx)} ${f(hy - 54)} ${f(hx - rx * 0.6)} ${f(hy - top)} ${f(hx)} ${f(hy - top)} C${f(hx + rx * 0.6)} ${f(hy - top)} ${f(hx + rx)} ${f(hy - 54)} ${f(hx + rx)} ${f(hy + 4)} C${f(hx + rx)} ${f(hy + 50)} ${f(hx + rx * 0.6)} ${f(hy + 61)} ${f(hx)} ${f(hy + 61)} C${f(hx - rx * 0.6)} ${f(hy + 61)} ${f(hx - rx)} ${f(hy + 50)} ${f(hx - rx)} ${f(hy + 4)} Z`
  const inX = hx + s * 6
  const inR = headRx + 6
  const lining = `M${f(inX - inR)} ${f(hy + 2)} C${f(inX - inR)} ${f(hy - 42)} ${f(inX - inR * 0.56)} ${f(hy - 66)} ${f(inX)} ${f(hy - 66)} C${f(inX + inR * 0.56)} ${f(hy - 66)} ${f(inX + inR)} ${f(hy - 42)} ${f(inX + inR)} ${f(hy + 2)} C${f(inX + inR)} ${f(hy + 46)} ${f(inX + inR * 0.64)} ${f(hBot + 2)} ${f(inX)} ${f(hBot + 2)} C${f(inX - inR * 0.64)} ${f(hBot + 2)} ${f(inX - inR)} ${f(hy + 46)} ${f(inX - inR)} ${f(hy + 2)} Z`
  const bx = (u: number) => f(hx + u * headScaleX + s * 7)
  const by = (v: number) => f(hy + v + hatLagY * 0.14)
  const lip = `M${f(inX - inR)} ${f(hy + 4)} C${f(inX - inR)} ${by(-28)} ${bx(-42)} ${by(-47)} ${bx(0)} ${by(-47)} C${bx(42)} ${by(-47)} ${f(inX + inR)} ${by(-28)} ${f(inX + inR)} ${f(hy + 4)}`
  const cap = `${lip} L${f(hx + rx - 3)} ${f(hy + 4)} C${f(hx + rx - 3)} ${by(-54)} ${bx(52)} ${by(-top + 3)} ${f(hx)} ${by(-top + 3)} C${bx(-52)} ${by(-top + 3)} ${f(hx - rx + 3)} ${by(-54)} ${f(hx - rx + 3)} ${f(hy + 4)} Z`
  const liningPart = `<path d="${lining}" fill="${paint.lining}" stroke="${INK}" stroke-width="2.4" ${RL}/><path d="${makeHeadPath(0)}" fill="none" stroke="${INK}" stroke-width="6.6" ${RL}/>`
  const lipPart = `<path d="${lip}" fill="none" stroke="${paint.seam}" stroke-width="6" ${RL} transform="translate(0 -4)" opacity="0.4"/><path d="${lip}" fill="none" stroke="${INK}" stroke-width="2.8" ${RL}/>`
  return {
    hx,
    hy,
    rx,
    top,
    bx,
    by,
    /** Daerah di atas bibir tudung, untuk memotong bentuk kepala yang bukan bola. */
    aboveLip: `${lip} V${f(hy + 30)} H${f(hx + 190)} V-160 H${f(hx - 190)} V${f(hy + 30)} H${f(inX - inR)} Z`,
    outline: `<path d="${ball}" fill="none" stroke="${INK}" stroke-width="7.2" ${RL}/>`,
    liningPart,
    lipPart,
    headBack: `<path d="${ball}" fill="${paint.fill}"/>${liningPart}`,
    front: `<path d="${cap}" fill="${paint.fill}"/>${lipPart}`,
    shine: `<path d="M${bx(-60)} ${by(-52)} Q${bx(-50)} ${by(-70)} ${bx(-32)} ${by(-78)}" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity="0.9"/><circle cx="${bx(-66)}" cy="${by(-38)}" r="3.6" fill="#ffffff" opacity="0.9"/>`,
    hatCastShadow: {
      d: `M${f(inX - inR - 14)} ${by(20)} C${f(inX - inR + 6)} ${by(-24)} ${bx(-40)} ${by(-38)} ${bx(0)} ${by(-38)} C${bx(40)} ${by(-38)} ${f(inX + inR - 6)} ${by(-24)} ${f(inX + inR + 14)} ${by(20)} V${by(-90)} H${f(inX - inR - 14)} Z`,
      opacity: '0.13',
    },
  }
}

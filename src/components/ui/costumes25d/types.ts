import type { SetId } from '@/domain/costume'
import type { CatPalette } from '../catExpressions'

/**
 * Kontrak modul kostum 2.5D untuk `CatRig2D` (PR C1+).
 *
 * Cara menambah batch baru (mis. `batch-showcase.ts`, `batch-biasa1.ts`, dll.):
 * 1. Ekspor `export const BATCH_<NAMA>: Costume25DBatch = { <setId>: { ... } }` berisi objek `Costume25DEntry`.
 *    Jangan mengimpor batch lain secara statis; pakai utilitas bersama dari `./helpers` dan tipe dari `./types`.
 * 2. Taruh semua `<linearGradient>`, `<radialGradient>`, `<pattern>`, dan `<clipPath>` (tanpa tag `<defs>`)
 *    di properti `defs`. `CatRig2D` otomatis memberi awalan unik per instans lewat `scopeSvgIds` pada `defs`
 *    dan setiap slot markup (`id="..."`, `url(#...)`, `href="#..."`, `xlink:href="#..."`), termasuk ID bawaan
 *    `new-garment-clip`, `arm-clip`, `head-clip`, `body-clip`, `ear-clip-0`, `ear-clip-1`.
 * 3. Untuk `<clipPath>` dinamis (seperti `pela-crown-clip-path` atau `helmet-dome-clip-path`), kembalikan
 *    `clipPaths: { '<id-path-tanpa-prefix>': d }` dari `render(ctx)`.
 * 4. Gunakan `ctx.at` (bernilai `0` saat `still` atau `reducedMotion`) untuk gerak kontinu agar pratinjau
 *    statis dan mode kurangi gerak diam rapi. Tambahkan `ctx.headYOff` pada koordinat kepala tetap agar topi
 *    atau helm tetap menempel saat kucing bernapas, berbicara, atau tidur.
 * 5. Pakai `...ctx.buildBody(sil, inner, shadeCol, opts)` untuk menghasilkan `bodyClip`, `bodyOl`, dan
 *    `bodyFront` dengan clip baju, bayangan leher, dan shading rim otomatis.
 * 6. Isi `sleeve` untuk lengan baju mochi otomatis (mengikuti warna bulu/corak maskot aktif), atau isi
 *    `armOl` / `armFar` / `armNear` di hasil `render(ctx)` bila butuh bentuk manset khusus.
 * 7. Daftarkan setiap `<setId>` baru di `COSTUME_25D_BATCH_MAP` pada `registry.ts` memakai fungsi
 *    `() => import('./batch-...')` (WAJIB dinamis demi anggaran muat pertama `check:load`).
 */

export const DEFAULT_COSTUME_VIEWBOX = '-22.9 -43.4 285.7 285.7'

export interface Costume25DPoint {
  x: number
  y: number
}

export interface Costume25DEar {
  idx: 0 | 1
  side: -1 | 1
  outerPath: string
  innerPath: string
  tip: Costume25DPoint
  ptL: Costume25DPoint
  ptR: Costume25DPoint
  iI: Costume25DPoint
  earZ: number
}

export interface Costume25DSleevePalette {
  sleeve: string
  weld?: string
  cuff: string
  trim?: string
  trim2?: string
  trimW?: number
  cuffDot?: string
  cuffEdge?: string
  shade: string
  seam: string
  seamOpacity?: number
  /** Ganti warna telapak tangan (mis. sarung tangan astronot atau penyelam). */
  glove?: string
  /** Garis lipatan ekstra di tengah tabung lengan (mis. siku baju antariksa). */
  midStripe?: string
  flare?: boolean
  furisode?: boolean
  /** Tambahan SVG opsional di dalam manset (koordinat lokal lengan). */
  cuffExtra?: string
  /** Tambahan SVG opsional di atas tabung lengan sebelum manset. */
  sleeveExtra?: string
  /** Lebar bahu dasar sebelum skala yaw (default 46; astronot 47). */
  shoulderBase?: number
}

export interface Costume25DCastShadow {
  d: string
  opacity: number | string
  fill?: string
}

export interface Costume25DRimLight {
  d?: string
  stroke: string
  opacity: number | string
  transform?: string
  strokeWidth?: number
}

export interface Costume25DSlots {
  /** Halo atau bintang latar paling belakang (slot `new-aura-bg`). */
  aura?: string
  /** Cincin atau pendar lantai di bawah bayangan (slot `new-aura-floor`). */
  auraFloor?: string
  /** Prop di belakang tubuh dan ekor di dalam `whole` (slot `new-back`). */
  back?: string
  /** Outline belakang tudung/shikoro di dalam `ol-head-wrap` (slot `slot-hood-back-ol`). */
  hoodBackOl?: string
  /** Lapisan bawah badan sebelum baju, mis. sepatu boot (slot `new-body-under`). */
  bodyUnder?: string
  /** Path siluet luar baju untuk `#new-garment-clip-path` dan outline 7.2px otomatis. */
  bodyClip?: string
  /** Outline badan kustom (slot `new-body-ol`). Bila kosong dan `bodyClip` diisi, dibuat otomatis. */
  bodyOl?: string
  /** Konten baju depan (slot `new-body`). */
  bodyFront?: string
  /** Override penuh outline lengan (slot `new-arm-ol`). */
  armOl?: string
  /** Override penuh lengan jauh (slot `new-arm-far`). */
  armFar?: string
  /** Override penuh lengan dekat (slot `new-arm-near`). */
  armNear?: string
  /** Belakang hiasan kepala, ikut miring bersama kepala (slot `new-head-back`). */
  headBack?: string
  /** Ikat kepala di dalam `head-clip` di belakang wajah (slot `new-head-band`). */
  headBand?: string
  /** Hiasan kepala, topi, atau kubah helm depan (slot `new-head-front`). */
  headFront?: string
  /** Kerah, cincin helm, atau pita leher di depan dagu (slot `new-collar-front`). */
  collarFront?: string
  /** Partikel atau orbit di belakang kucing (slot `new-orbit-back`). */
  orbitBack?: string
  /** Partikel atau orbit di depan kucing (slot `new-orbit-front`). */
  orbitFront?: string
  /** Lapisan depan tambahan yang digabung tepat setelah `orbitFront`. */
  front?: string
  /** Bayangan kontak topi di dahi (dalam `head-clip`). */
  hatCastShadow?: Costume25DCastShadow | null
  /** Rim light malam pada tepi kepala (dalam `head-clip`). */
  headRimLight?: Costume25DRimLight | null
  /** Peta `idPathClip -> d` untuk `<clipPath>` dinamis di `entry.defs` (tanpa prefix instans). */
  clipPaths?: Record<string, string>
}

export interface Costume25DBodyOptions {
  neckOp?: number
  rimBase?: number
  rimAmp?: number
  rimTop?: number
  rimBot?: number
  extraOl?: string
  afterClip?: string
}

export interface Costume25DContext {
  t: number
  /** Waktu animasi efektif (`0` saat `still` atau `reducedMotion`). */
  at: number
  dt: number
  s: number
  c: number
  absS: number
  yawRad: number
  hCx: number
  headRx: number
  hTop: number
  hBot: number
  hMid: number
  headYOff: number
  /** Miring kepala dalam derajat, berporos di (120, 174); untuk bagian tudung yang digambar di `back`. */
  headTilt: number
  headScaleX: number
  frontShift: number
  frontScaleX: number
  shoulderHalf: number
  bodyD: string
  bodyYOff: number
  cheekShift: number
  pitchPx: number
  breath: number
  shadeSide: -1 | 1
  rimX1: number
  rimX2: number
  neckD: string
  hatLagX: number
  hatLagY: number
  hatLagRot: number
  propAng: number
  backLagX: number
  patActive: boolean
  patElapsed: number
  surgeEnv: number
  surgeAge: number
  shSc: number
  still: boolean
  night: boolean
  reducedMotion: boolean
  prefix: string
  palette: CatPalette
  ears: readonly Costume25DEar[]
  armLiftL: number
  armLiftR: number
  makeHeadPath: (yOff?: number) => string
  makeBodySil: (hemBase: number, shoulderDelta?: number) => string
  buildBody: (
    sil: string,
    inner: string,
    shadeCol: string,
    opts?: Costume25DBodyOptions,
  ) => Pick<Costume25DSlots, 'bodyClip' | 'bodyOl' | 'bodyFront'>
  f: (n: number) => string
  f2: (n: number) => string
  INK: string
  RL: string
}

export interface Costume25DEntry {
  id: SetId
  /** Isi `<defs>` tanpa tag pembungkus `<defs>`. ID otomatis diberi prefix per instans. */
  defs: string
  ears: 'show' | 'hide' | 'kabuto'
  hideBody?: boolean
  hideArms?: boolean
  hideTail?: boolean
  hideAhoge?: boolean
  hideShadow?: boolean
  /** Amplitudo melayang vertikal (px) saat beranimasi (`0` = menapak). */
  hover?: number
  ringLight?: string
  ringDark?: string
  patColors?: readonly [string, string, string]
  /** Override `viewBox` persegi bila prop keluar dari `-22.9 -43.4 285.7 285.7`. */
  viewBox?: string
  /** Konfigurasi lengan baju otomatis. */
  sleeve?: Costume25DSleevePalette
  render: (ctx: Costume25DContext) => Costume25DSlots
}

export type Costume25DBatch = Partial<Record<SetId, Costume25DEntry>>

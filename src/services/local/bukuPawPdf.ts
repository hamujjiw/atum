import { isNativeApp, remoteAssetUrl } from '../platform'
import { supabase } from '../supabase/client'

/** Tanda masuk akun, supaya server bisa memeriksa hak unduhnya (pdfGuard.mjs). */
async function accountHeaders(): Promise<Record<string, string>> {
  const token = (await supabase?.auth.getSession())?.data.session?.access_token
  return token ? { Authorization: `Bearer ${token}` } : {}
}

/**
 * Menempelkan watermark nama/email dan tanggal unduh pada setiap halaman PDF secara lokal di browser.
 * `pdf-lib` dimuat lewat dynamic import supaya baru diunduh saat pengguna menekan tombol Unduh.
 */
export async function stampBukuPawPdf(
  pdfBytes: Uint8Array,
  watermark: string,
): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts, degrees, rgb } = await import('pdf-lib')
  const doc = await PDFDocument.load(pdfBytes)
  const font = await doc.embedFont(StandardFonts.Helvetica)
  const pages = doc.getPages()

  for (const page of pages) {
    const { width, height } = page.getSize()
    const diagSize = watermark.length > 34 ? 22 : 26
    const diagWidth = font.widthOfTextAtSize(watermark, diagSize)
    // Watermark diagonal samar di tengah halaman.
    page.drawText(watermark, {
      x: Math.max(48, (width - diagWidth * 0.82) / 2),
      y: height * 0.36,
      size: diagSize,
      font,
      color: rgb(0.35, 0.38, 0.45),
      opacity: 0.11,
      rotate: degrees(32),
    })

    // Watermark kecil di kaki halaman agar tetap terbaca saat dicetak.
    const footSize = 7.5
    const footText = `Lisensi pribadi: ${watermark}`
    const footWidth = font.widthOfTextAtSize(footText, footSize)
    page.drawText(footText, {
      x: Math.max(42, (width - footWidth) / 2),
      y: 16,
      size: footSize,
      font,
      color: rgb(0.42, 0.45, 0.5),
      opacity: 0.65,
    })
  }

  return doc.save()
}

/**
 * Mengambil PDF statis (Buku Paw atau Buku JFT) dari asal aplikasi, menempel watermark di browser tanpa mengirim data ke server,
 * lalu memicu unduhan berkas PDF.
 */
export async function downloadBukuPdf(url: string, watermark: string): Promise<void> {
  const name = url.slice(url.lastIndexOf('/') + 1)
  const assetUrl = remoteAssetUrl(url)
  const headers = await accountHeaders()
  let raw: Uint8Array
  if (import.meta.env.MODE === 'mobile' && isNativeApp() && /^https?:\/\//i.test(assetUrl)) {
    const { nativeFetchBytes } = await import('../native/http')
    const response = await nativeFetchBytes(assetUrl, headers)
    if (!response.ok) throw new Error(`Gagal memuat ${name} (${response.status})`)
    raw = new Uint8Array(await response.arrayBuffer())
  } else {
    const response = await fetch(assetUrl, { headers })
    if (!response.ok) throw new Error(`Gagal memuat ${name} (${response.status})`)
    raw = new Uint8Array(await response.arrayBuffer())
  }
  const stamped = await stampBukuPawPdf(raw, watermark)
  const fileName = `atum-${name}`
  if (import.meta.env.MODE === 'mobile' && isNativeApp()) {
    const { saveNativePdf } = await import('../native/files')
    await saveNativePdf(fileName, stamped)
    return
  }
  const copy = new Uint8Array(stamped.byteLength)
  copy.set(stamped)
  const blob = new Blob([copy], { type: 'application/pdf' })
  const objectUrl = URL.createObjectURL(blob)
  try {
    const link = document.createElement('a')
    link.href = objectUrl
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    link.remove()
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
  }
}

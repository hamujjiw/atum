import { Directory, Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'

function uint8ToBase64(bytes: Uint8Array): string {
  const CHUNK = 0x8000
  let binary = ''
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK))
  }
  return btoa(binary)
}

/**
 * Simpan PDF Buku Paw yang sudah ber-watermark ke penyimpanan perangkat lewat Filesystem native,
 * verifikasi berkasnya benar-benar tertulis, lalu buka lembar Share/simpan sistem agar pengguna
 * bisa langsung membuka atau menyimpan berkas PDF tersebut.
 */
export async function saveNativePdf(fileName: string, bytes: Uint8Array): Promise<void> {
  const data = uint8ToBase64(bytes)
  let savedUri = ''
  let savedPersistently = false

  try {
    const result = await Filesystem.writeFile({
      path: `atum/${fileName}`,
      data,
      directory: Directory.Documents,
      recursive: true,
    })
    const stat = await Filesystem.stat({
      path: `atum/${fileName}`,
      directory: Directory.Documents,
    })
    if (result.uri && stat.size > 0) {
      savedUri = result.uri
      savedPersistently = true
    }
  } catch {
    // Fallback ke Cache (mis. perangkat Android lama dengan pembatasan storage) lalu wajib lewat Share.
  }

  if (!savedUri) {
    const result = await Filesystem.writeFile({
      path: `buku/${fileName}`,
      data,
      directory: Directory.Cache,
      recursive: true,
    })
    const stat = await Filesystem.stat({
      path: `buku/${fileName}`,
      directory: Directory.Cache,
    })
    if (!result.uri || stat.size <= 0) {
      throw new Error(`Gagal menyimpan ${fileName} ke perangkat`)
    }
    savedUri = result.uri
  }

  try {
    const canShare = await Share.canShare().catch(() => ({ value: true }))
    if (canShare.value) {
      await Share.share({
        title: fileName,
        files: [savedUri],
        dialogTitle: fileName,
      })
    } else if (!savedPersistently) {
      throw new Error(`Berbagi berkas tidak tersedia untuk ${fileName}`)
    }
  } catch (error) {
    // Jika berkas hanya berada di Cache (belum tersimpan permanen di Documents), kegagalan/pembatalan Share
    // berarti PDF belum benar-benar tersimpan bagi pengguna.
    if (!savedPersistently) throw error
  }
}

/**
 * Simpan gambar PNG sementara ke Cache perangkat lalu buka lembar Share native Android/iOS.
 */
export async function shareNativeImage(fileName: string, blob: Blob, title: string): Promise<void> {
  const bytes = new Uint8Array(await blob.arrayBuffer())
  const data = uint8ToBase64(bytes)
  const result = await Filesystem.writeFile({
    path: `share/${fileName}`,
    data,
    directory: Directory.Cache,
    recursive: true,
  })
  if (!result.uri) {
    throw new Error(`Gagal menyiapkan gambar ${fileName} untuk dibagikan`)
  }
  await Share.share({
    title,
    files: [result.uri],
    dialogTitle: title,
  })
}

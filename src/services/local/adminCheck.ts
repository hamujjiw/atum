const listeners = new Set<() => void>()
/** `uid` akun yang pemeriksaan admin-nya sudah selesai (berhasil, gagal, atau habis waktu) pada pemuatan ini. */
let settled = new Set<string>()
let noSession = false

function emit() {
  for (const listener of listeners) listener()
}

/** Tandai pemeriksaan admin selesai untuk `uid` (atau `null` bila `INITIAL_SESSION` tanpa sesi aktif). */
export function markAdminCheckSettled(uid: string | null) {
  if (uid === null) {
    if (noSession) return
    noSession = true
  } else {
    const nextNoSession = uid.length > 0 ? false : noSession
    if (nextNoSession === noSession && settled.has(uid)) return
    noSession = nextNoSession
    if (!settled.has(uid)) settled = new Set(settled).add(uid)
  }
  emit()
}

/** Bersihkan penanda saat keluar atau berpindah akun di tab yang sama. */
export function resetAdminCheck() {
  if (!noSession && settled.size === 0) return
  noSession = false
  settled = new Set()
  emit()
}

export function isAdminCheckSettled(uid: string): boolean {
  return noSession || settled.has(uid)
}

export function subscribeAdminCheck(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

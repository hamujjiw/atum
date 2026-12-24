/** Kostum event yang sedang dikejar pemilik Pass atau Maneki. Pilihan per perangkat; capnya sendiri ikut akun. */
const KEY = 'atum:event-kejar'

function read(): string {
  try {
    return window.localStorage.getItem(KEY) ?? ''
  } catch {
    return ''
  }
}

let current = read()
const listeners = new Set<() => void>()

export const catchUpChoice = {
  get: () => current,
  put(theme: string) {
    current = theme
    try {
      window.localStorage.setItem(KEY, theme)
    } catch {
      // Penyimpanan diblokir: hanya berlaku selama halaman ini terbuka.
    }
    listeners.forEach((listener) => listener())
  },
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => void listeners.delete(listener)
  },
}

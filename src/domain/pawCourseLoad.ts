import type { CoursePaw } from './pawCourse'

// Satu berkas JSON per Paw sebagai aset terpisah, diambil saat Paw itu dibuka. Bukan impor modul, supaya tidak
// berbagi potongan dengan bank soal ujian (pawCourseFull) yang memuat semua Paw sekaligus. Pratinjau artifact
// adalah satu berkas yang sudah memuat semua Paw, jadi di sana modulnya diimpor langsung tanpa salinan kedua.
const files: Record<string, () => Promise<string | CoursePaw>> =
  import.meta.env.MODE === 'artifact'
    ? import.meta.glob<CoursePaw>(
        ['../../content/paw-[0-9][0-9].json', '../../content/paw-[0-9][0-9][0-9].json'],
        { import: 'default' },
      )
    : import.meta.glob<string>(
        ['../../content/paw-[0-9][0-9].json', '../../content/paw-[0-9][0-9][0-9].json'],
        {
          query: '?url',
          import: 'default',
        },
      )
const loaded = new Map<string, Promise<CoursePaw | undefined>>()

async function read(file: () => Promise<string | CoursePaw>, id: string): Promise<CoursePaw> {
  const source = await file()
  if (typeof source !== 'string') return source
  const response = await fetch(source)
  if (!response.ok) throw new Error(`Paw ${id}: ${response.status}`)
  return (await response.json()) as CoursePaw
}

/** Isi lengkap satu Paw 03 ke atas; undefined kalau tidak ada berkasnya. */
export function loadCoursePaw(id: string): Promise<CoursePaw | undefined> {
  const known = loaded.get(id)
  if (known) return known
  const file = files[`../../content/${id}.json`]
  const promise = file ? read(file, id) : Promise.resolve(undefined)
  // Gagal muat (jaringan) boleh dicoba lagi.
  promise.catch(() => loaded.delete(id))
  loaded.set(id, promise)
  return promise
}

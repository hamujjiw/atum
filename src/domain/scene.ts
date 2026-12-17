import { MASCOTS, type MascotId } from './mascot'

/** Latar soal obrolan kucing, dipilih dari konteks soal di generator konten. */
export const SCENES = [
  'taman',
  'sekolah',
  'kantor',
  'rumah',
  'toko',
  'stasiun',
  'jalan',
  'restoran',
  'kafe',
  'kios',
  'klinik',
  'museum',
  'bandara',
] as const
export type SceneId = (typeof SCENES)[number]
/** Kucing lawan bicara: salah satu kucing selain kucing pengguna, tetap sama untuk soal yang sama. */
export function chatPartner(own: MascotId, key: string): MascotId {
  const others = MASCOTS.filter((mascot) => mascot !== own)
  let hash = 0
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return others[hash % others.length] ?? 'miko'
}

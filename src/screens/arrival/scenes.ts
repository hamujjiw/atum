import momochi from '@/assets/kota/momochi.svg'
import momochiFront from '@/assets/kota/momochi-fg.svg'
import peron from '@/assets/kota/peron.svg'
import peronFront from '@/assets/kota/peron-fg.svg'
import peronPillars from '@/assets/kota/peron-tiang.svg'
import plaza from '@/assets/kota/plaza.svg'
import plazaFront from '@/assets/kota/plaza-fg.svg'
import yatai from '@/assets/kota/yatai.svg'
import yataiFront from '@/assets/kota/yatai-fg.svg'
import type { MascotId } from '@/domain/mascot'

export type PlaceId = 'peron' | 'plaza' | 'yatai' | 'momochi'

export interface Place {
  id: PlaceId
  art: string
  /** Perabot di depan kucing penghuni, supaya kakinya tertutup. */
  front: string
  /** Lapisan paling depan (tiang) yang menutupi kucing pengguna saat lewat. */
  over?: string
  /** Garis tanah jalur jalan kucing pengguna, dalam satuan gambar (400 x 616). */
  walkY: number
  /** Kucing tuan rumah dengan penampilan khasnya sendiri (`host` di `Cat`). */
  host: { id: MascotId; x: number; y: number; width: number }
}

/** Urutan tempat yang dilewati kucing; tiap tempat menyembunyikan satu kucing tuan rumah. */
export const PLACES: Place[] = [
  {
    id: 'peron',
    art: peron,
    front: peronFront,
    over: peronPillars,
    walkY: 528,
    host: { id: 'atum', x: 108, y: 458, width: 104 },
  },
  {
    id: 'plaza',
    art: plaza,
    front: plazaFront,
    walkY: 528,
    host: { id: 'miko', x: 258, y: 492, width: 104 },
  },
  {
    id: 'yatai',
    art: yatai,
    front: yataiFront,
    walkY: 528,
    host: { id: 'ace', x: 284, y: 429, width: 100 },
  },
  {
    id: 'momochi',
    art: momochi,
    front: momochiFront,
    walkY: 528,
    host: { id: 'mochi', x: 322, y: 440, width: 100 },
  },
]

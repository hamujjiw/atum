import { weekDates } from '@/domain/closet'
import { localDate } from '@/domain/dates'
import type { SetId } from '@/domain/costume'
import type { MascotId } from '@/domain/mascot'
import { store } from './store'

/** Papan contoh untuk pengembangan dan pratinjau tanpa server, sebentuk jawaban `rank_state`. */

const row = (
  name: string,
  cat: string,
  mascot: MascotId,
  wear: SetId | null,
  level: string,
  xp: number,
  extra: { plan?: 'maneki' | 'pass'; champion?: boolean; me?: boolean } = {},
) => ({ name, cat, mascot, look: null, wear, level, xp, ...extra })

const OTHERS = [
  row('Dimas', 'Cimol', 'mochi', 'awan', 'N4', 1240, { plan: 'maneki' }),
  row('nasgor', 'Garong', 'ace', 'astronot', 'Kana', 1115),
  row('Yuki', 'Miko', 'miko', 'peri', 'N5', 980, { plan: 'pass' }),
  row('tehpoci', 'Atum', 'atum', 'penyelam', 'Kana', 860, { champion: true }),
  row('Senja', 'Oyen', 'miko', null, 'N5', 815, { plan: 'maneki' }),
  row('rara', 'Boba', 'ace', 'ramen', 'N4', 770, { plan: 'pass' }),
  row('belajar kanji', 'Mochi', 'mochi', 'ninja', 'N3', 690),
  row('Aki', 'Lili', 'miko', 'sakura', 'Kana', 640),
  row('seblak', 'Abu', 'atum', null, 'N5', 610),
  row('Hana', 'Tofu', 'mochi', 'kimono', 'Kana', 555),
  row('panda', 'Ace', 'ace', 'roti', 'N4', 520),
]

let name: string | null = 'Kamu'

function board() {
  const { user } = store.getState()
  const week = weekDates(localDate())[0]!
  const me = {
    ...row(name ?? '', '', user?.mascot ?? 'atum', user?.closet?.wear ?? null, 'N5', 735),
    cat: user?.settings.catName ?? null,
    look: user?.settings.look ?? null,
    me: true,
  }
  return {
    week,
    endsAt: new Date(Date.parse(`${week}T00:00:00+07:00`) + 7 * 86_400_000).toISOString(),
    name,
    hidden: false,
    rows: name ? [...OTHERS, me] : [],
    prizes: [],
  }
}

export const rankSample = {
  board,
  join(next: string) {
    name = next
    return board()
  },
  leave() {
    name = null
  },
}

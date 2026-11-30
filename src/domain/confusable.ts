import type { KanaScript } from './content'

const HIRA_GROUPS = [
  'あおめぬ',
  'いりこ',
  'うらつ',
  'さきちら',
  'はほけま',
  'るろそ',
  'ねれわ',
  'しつん',
  'たなに',
  'まもほ',
] as const

const KATA_GROUPS = [
  'シツソンノ',
  'クケタ',
  'ウワフ',
  'アマヤ',
  'コユロ',
  'チテ',
  'ナメヌス',
  'ヲヨ',
] as const

const GROUPS = [...HIRA_GROUPS, ...KATA_GROUPS]

/** Daftar kelompok huruf mirip untuk satu aksara (mis. さ/ち, ぬ/め, シ/ツ, ソ/ン). */
export function confusableGroupsFor(script: KanaScript): readonly string[] {
  return script === 'hira' ? HIRA_GROUPS : KATA_GROUPS
}

/** Huruf yang bentuknya mirip, dipakai sebagai pengecoh supaya latihan tidak terlalu mudah. */
export function confusablesOf(kana: string): string[] {
  if ([...kana].length !== 1) return []
  return GROUPS.filter((group) => group.includes(kana)).flatMap((group) =>
    [...group].filter((char) => char !== kana),
  )
}

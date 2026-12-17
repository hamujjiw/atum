export const VOICE_PACK_SPLIT: number

export type VoiceBucket =
  | 'core'
  | 'fukuoka'
  | 'hiroshima'
  | 'okayama'
  | 'kobe'
  | 'osaka'
  | 'kyoto'
  | 'nagoya'
  | 'n2'
  | 'exams'
  | 'simulasi'
  | 'latsol'
  | 'focus'

export const VOICE_BUCKETS: readonly VoiceBucket[]
export const VOICE_BUCKET_SET: ReadonlySet<VoiceBucket>
export function classifyVoicePack(pack: number): VoiceBucket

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
  | 'kotoba-n3'
  | 'n2'
  | 'exams'
  | 'simulasi'
  | 'latsol'
  | 'focus'
  | 'jft'

export const VOICE_BUCKETS: readonly VoiceBucket[]
export const VOICE_BUCKET_SET: ReadonlySet<VoiceBucket>
export const VOICE_CLIP_BUCKET_OVERRIDES: Readonly<Partial<Record<string, VoiceBucket>>>
export function classifyVoicePack(pack: number): VoiceBucket
export function classifyVoiceClip(key: string, pack: number): VoiceBucket

export type EnDictBucketName =
  | 'core'
  | 'units'
  | 'exams'
  | 'tickets'
  | 'chats'
  | 'letters'
  | 'stories'
  | 'latsol-n5'
  | 'latsol-n4'
  | 'latsol-n3'
  | 'latsol-n2'
  | 'placement'
  | 'kotoba-n3'

export function collectContentBuckets(root?: string): Record<EnDictBucketName, Set<string>>
export function collectContentStrings(root?: string): Map<string, Set<string>>
export function missingStrings(locale: string, root?: string): [string, Set<string>][]

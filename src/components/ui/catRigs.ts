import type { CatStage } from '@/domain/catGrowth'
import type { MascotId } from '@/domain/mascot'

const sources = import.meta.glob<string>('../../assets/cat/rig/*.svg', {
  eager: true,
  import: 'default',
  query: '?raw',
})

export const rigs = Object.fromEntries(
  Object.entries(sources).map(([path, svg]) => [path.split('/').pop()?.replace('.svg', ''), svg]),
) as Partial<Record<`${MascotId}-${CatStage}`, string>>

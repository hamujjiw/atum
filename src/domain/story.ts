import type { CatMood } from '@/domain/mascot'
import type { MascotId } from './mascot'
import type { OutfitId } from './outfit'
import type { SceneId } from './scene'

/** Cerita bergambar (tugas 22): satu per unit, terbuka setelah ulangan unitnya lulus. */
export interface StoryLine {
  who: 'me' | MascotId
  jp: string
  audioText: string
  meaning: string
  items: string[]
}

export interface StoryPanel {
  scene: SceneId
  caption: string
  cats: { who: 'me' | MascotId; mood: CatMood; outfit?: OutfitId }[]
  lines: StoryLine[]
}

export interface StoryQuestion {
  prompt: string
  choices: string[]
  answer: string
}

export interface Story {
  unit: string
  title: string
  panels: StoryPanel[]
  questions: StoryQuestion[]
}

/** Disimpan di progress.lessons tanpa migrasi: timesCompleted dan bestAccuracy jawaban pemahaman. */
export const storyKey = (unitId: string) => `cerita-${unitId}`

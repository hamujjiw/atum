import { wordSections } from '@/domain/wordSession'
import { course, itemsById } from '@/services/local/contentService'

/** Isi tab Kata: kata benda bergambar per unit, dan urutan belajarnya. */
export const sections = wordSections(course, itemsById)
export const wordOrder = sections.flatMap((section) => section.words)

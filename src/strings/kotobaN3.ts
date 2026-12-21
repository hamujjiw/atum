import { localeService } from '@/services/local/localeService'

const plural = (count: number, one: string, many: string) => (count === 1 ? one : many)

const id = {
  backToWords: 'Kembali ke Kata',
  backToThemes: 'Daftar tema',
  progress: (learned: number, total: number) => `${learned} dari ${total} kata dipelajari`,
  practiceAll: 'Latih Kotoba N3',
  learnNew: (count: number) => `Pelajari ${count} kata baru`,
  practiceTheme: 'Latih tema ini',
  themeCount: (learned: number, total: number) => `${learned}/${total}`,
  categories: {
    all: 'Semua',
    noun: 'Kata benda',
    adverb: 'Penghubung',
    katakana: 'Katakana',
    verb: 'Kata kerja',
    adjective: 'Kata sifat',
  },
  example: 'Contoh kalimat',
  pairVi: 'Intransitif',
  pairVt: 'Transitif',
  pairWith: 'Pasangan:',
  learnDone: 'Kata baru tersimpan!',
  learnCount: (count: number) => `${count} kata masuk ke Ulangan`,
}

const en: typeof id = {
  backToWords: 'Back to Words',
  backToThemes: 'Themes',
  progress: (learned: number, total: number) => `${learned} of ${total} words learned`,
  practiceAll: 'Practice N3 vocabulary',
  learnNew: (count: number) => `Learn ${count} new ${plural(count, 'word', 'words')}`,
  practiceTheme: 'Practice this theme',
  themeCount: (learned: number, total: number) => `${learned}/${total}`,
  categories: {
    all: 'All',
    noun: 'Nouns',
    adverb: 'Connectors',
    katakana: 'Katakana',
    verb: 'Verbs',
    adjective: 'Adjectives',
  },
  example: 'Example sentence',
  pairVi: 'Intransitive',
  pairVt: 'Transitive',
  pairWith: 'Pair:',
  learnDone: 'New words saved!',
  learnCount: (count: number) => `${count} ${plural(count, 'word', 'words')} added to Review`,
}

export const n3Strings = localeService.locale === 'en' ? en : id

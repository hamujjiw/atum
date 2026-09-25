/**
 * Seluruh teks antarmuka Manabi dalam bahasa Indonesia (PRD Bagian 4 poin 8).
 * Komponen tidak boleh menulis teks antarmuka langsung, selalu ambil dari sini.
 * Gaya bahasa: santai dan hangat, menyapa dengan "kamu", kalimat singkat (PRD Bagian 12).
 */
export const t = {
  app: {
    name: 'Manabi',
    logo: 'まなび',
  },

  common: {
    continue: 'Lanjut',
    check: 'Periksa',
    close: 'Tutup',
    back: 'Kembali',
    start: 'Mulai',
    resume: 'Lanjutkan',
    retry: 'Coba lagi',
    later: 'Nanti saja',
    or: 'atau',
    loading: 'Memuat',
    listen: 'Dengarkan',
    listenSlow: 'Putar lambat',
  },

  feedback: {
    praise: ['Betul!', 'Mantap!', 'Keren, lanjut!', 'Tepat sekali!', 'Sugoi!'],
    wrong: 'Belum tepat.',
    correctAnswer: 'Jawaban yang benar:',
    retryMarker: 'Yuk, ulangi yang tadi salah',
    choiceCorrect: 'Jawaban benar',
    choiceWrong: 'Jawaban salah',
  },

  lesson: {
    exitTitle: 'Keluar dari pelajaran?',
    exitBody: 'Progres pelajaran ini tidak disimpan.',
    exitStay: 'Lanjut belajar',
    exitLeave: 'Keluar',
    progressLabel: 'Progres pelajaran',
  },

  home: {
    dailyGoalProgress: (done: number, goal: number) => `${done} dari ${goal} pelajaran hari ini`,
    dailyGoalReached: 'Target hari ini tercapai!',
    streakUp: (days: number) => `Streak kamu jadi ${days} hari 🔥`,
    reviewEmpty: 'Semua ulangan beres. Cek lagi nanti ya.',
    nodeLocked: 'Selesaikan unit sebelumnya dulu',
  },

  unit: {
    comingSoon: 'Konten unit ini sedang disiapkan',
  },

  status: {
    loadFailed: 'Ada yang tidak beres. Coba lagi ya.',
  },
} as const

/** Memilih satu kalimat pujian secara acak untuk lembar umpan balik benar. */
export function randomPraise(): string {
  const list = t.feedback.praise
  return list[Math.floor(Math.random() * list.length)] ?? list[0]
}

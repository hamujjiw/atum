import type { CatMood, CatStage } from '@/domain/catGrowth'
import type { ComboPage } from '@/domain/combo'
import type { LessonKind } from '@/domain/content'
import type { CostumeId } from '@/domain/costume'
import type { DayPart } from '@/domain/dates'
import type { MascotId } from '@/domain/mascot'
import type { BadgeId } from '@/domain/progressModel'

const number = new Intl.NumberFormat('id-ID')
export const formatNumber = (value: number) => number.format(value)
const month = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' })
export const formatMonth = (time: number) => month.format(time)

export interface BubbleLine {
  jp: string
  romaji: string
  id: string
}

export interface IntroSlide {
  title: string
  body: string
  /** Sorotan kecil di atas judul. */
  badge?: string
}

export const t = {
  app: {
    name: 'atum',
    tagline: 'まいにち、すこしずつ',
    description: 'Belajar bahasa Jepang dari nol, 10 menit sehari.',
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
    listenSlow: 'Putar pelan',
    minutes: (value: number) => `${value} menit`,
    xp: (value: number) => `${formatNumber(value)} XP`,
  },

  nav: {
    label: 'Navigasi utama',
    reviewBadge: (count: number) => `${count} ulangan menunggu`,
    kanaBadge: 'Belum mulai belajar huruf',
    learn: 'Belajar',
    review: 'Ulangan',
    kana: 'Huruf',
    words: 'Kata',
    profile: 'Profil',
  },

  desktop: {
    goalTitle: 'Target hari ini',
    goalBody: (done: number, target: number) => `${done} dari ${target} pelajaran`,
    goalDone: 'Target hari ini tercapai!',
    reviewTitle: 'Ulangan',
    reviewBody: (count: number) =>
      count > 0 ? `${count} item siap diulang` : 'Belum ada yang perlu diulang',
    reviewStart: 'Mulai ulangan',
  },

  language: {
    label: 'Bahasa',
    body: 'Bahasa untuk tampilan dan isi pelajaran.',
    /** Nama, pertanyaan, dan keterangan tiap bahasa ditulis dalam bahasanya sendiri, sama di semua versi. */
    names: { id: 'Bahasa Indonesia', en: 'English' },
    short: { id: 'ID', en: 'EN' },
    question: {
      id: 'Mau belajar pakai bahasa apa?',
      en: 'Which language do you want to learn in?',
    },
    details: {
      id: 'Penjelasan dan arti kata dalam bahasa Indonesia',
      en: 'Explanations and word meanings in English',
    },
  },

  welcome: {
    pawLabel: 'Ketuk paw atum',
    pet: (name: string) => `Elus ${name}`,
    start: 'Mulai belajar',
    haveAccount: 'Aku sudah punya akun',
    catAlt: 'Atum, Miko, Ace, dan Mochi menyambutmu',
    free: 'Gratis sepenuhnya, tanpa langganan',
    aboutLink: 'Tentang atum dan privasi',
    demo: 'Coba mode demo',
  },

  intro: {
    skip: 'Lewati',
    back: 'Kembali',
    next: 'Lanjut',
    progress: (current: number, total: number) => `Bagian ${current} dari ${total}`,
    slides: [
      {
        title: 'Halo, ini atum!',
        body: 'Tempat belajar bahasa Jepang dari nol.',
      },
      {
        title: 'Sedikit, tapi tiap hari',
        body: 'Mulai dari huruf dan kata sehari-hari. Cukup 5 sampai 10 menit sehari.',
      },
      {
        title: 'Ikuti jejaknya',
        body: 'Satu unit, satu jejak kaki kucing. Urutan babnya mengikuti Minna no Nihongo 1, dengan kalimat dan latihan khas atum.',
        badge: 'Mengikuti Minna no Nihongo 1',
      },
      {
        title: 'Temanmu ikut tumbuh',
        body: 'Setiap kamu belajar, kucingmu ikut besar. Jangan lupa dielus juga.',
      },
    ] as IntroSlide[],
    adoptTitle: 'Pilih teman belajarmu',
    adoptBody: 'Dia bakal nemenin kamu dari huruf pertama sampai unit terakhir.',
    adoptGroup: 'Kucing yang bisa diadopsi',
    adoptHint: 'Ketuk salah satu buat kenalan dulu.',
    adoptNote:
      'Keempatnya sama-sama gampang nangis kalau kamu salah jawab. Tenang, cukup coba lagi.',
    adopt: (name: string) => `Adopsi ${name}`,
    wordMeaning: 'air',
    goal: 'できた！',
  },

  notice: {
    resetTitle: 'Ada pembaruan besar!',
    resetBody:
      'Tes penempatan sudah kami perbaiki supaya lebih pas dengan materi tiap unit. Untuk penyesuaian itu, progres belajarmu direset, jadi kamu perlu mengisi pengaturan awal dan ikut tes penempatan lagi. XP, streak, kucing, dan lencanamu tetap aman.',
    resetButton: 'Oke, mengerti',
  },

  onboarding: {
    step: (current: number, total: number) => `Langkah ${current} dari ${total}`,
    reasonTitle: 'Kenapa kamu belajar bahasa Jepang?',
    reasons: {
      budaya: 'Budaya dan hiburan',
      kerja: 'Kerja atau magang di Jepang',
      studi: 'Studi',
      penasaran: 'Cuma penasaran',
    },
    anime: {
      name: 'Menjadi anime sepenuhnya',
      detail: 'Pindah ke dunia 2D dan jadi tokoh utama',
      nopeTitle: 'Yang bener aja…',
      nopeBody:
        'Kucing aja belum bisa pindah ke dunia anime, apalagi kamu. Coba pilih alasan yang lebih masuk akal dulu.',
      back: 'Kembali',
    },
    reasonDetails: {
      budaya: 'Paket bonus kata anime, manga, dan hewan kesayangan',
      kerja: 'Ungkapan sopan buat di tempat kerja',
      studi: 'Kata-kata buat di sekolah dan kampus',
      penasaran: 'Ungkapan jalan-jalan, santai tanpa target',
    },
    goalFor: {
      budaya: 'Cukup buat pelan-pelan paham anime, lagu, dan budaya Jepang.',
      kerja: 'Buat kerja atau magang, latihan 20 menit sehari paling kerasa hasilnya.',
      studi: 'Buat persiapan studi, target Serius bikin kamu maju lebih cepat.',
      penasaran: 'Santai dulu. Targetnya bisa dinaikkan kapan saja.',
    },
    goalEstimate: (detail: string, months: number) =>
      `${detail} · semua unit selesai ±${months} bulan`,
    goalTitle: 'Mau belajar berapa banyak tiap hari?',
    goalHint: 'Bisa diubah kapan saja di Pengaturan.',
    goals: {
      1: { name: 'Santai', detail: '1 pelajaran · ±5 menit' },
      2: { name: 'Normal', detail: '2 pelajaran · ±10 menit' },
      4: { name: 'Serius', detail: '4 pelajaran · ±20 menit' },
    },
    recommended: 'Disarankan',
    kanaTitle: 'Seberapa kenal kamu dengan huruf Jepang?',
    kana: {
      none: { name: 'Belum sama sekali', detail: 'Mulai dari kata sehari-hari, dibantu romaji' },
      hiragana: { name: 'Sudah bisa hiragana', detail: 'Tes huruf, lalu tes kosakata dasar' },
      both: {
        name: 'Sudah bisa hiragana dan katakana',
        detail: 'Tes huruf, lalu tes kosakata dasar',
      },
    },
  },

  focus: {
    reasons: { budaya: 'Budaya', kerja: 'Kerja', studi: 'Studi', penasaran: 'Jalan-jalan' },
    chip: (reason: string) => `Paket fokus · ${reason}`,
    progress: (done: number, total: number) => `${done} dari ${total} sesi paket fokus`,
    locked: (code: string, title: string) => `Terbuka setelah Unit ${code} ${title} selesai`,
    start: 'Mulai paket',
    continue: 'Lanjutkan paket',
    done: 'Paket fokus beres!',
    settingTitle: 'Tujuan belajar',
    settingBody: 'Ini menentukan paket fokus dan saran target harianmu.',
  },

  placement: {
    label: 'Tes penempatan',
    parts: { hiragana: 'Hiragana', katakana: 'Katakana', kosakata: 'Kosakata dasar' },
    dontKnow: 'Aku belum tahu',
    note: 'Jawaban tidak dinilai satu per satu supaya cepat. Hasilnya muncul di akhir.',
    bridgeChip: 'Hurufmu sudah lancar',
    bridgeTitle: 'Sekarang tes kosakata dasar',
    bridgeBody:
      'Empat soal per tahap, mulai dari Tahap 1. Kalau lulus, langsung lompat ke tahap yang lebih tinggi. Kalau belum, cukup sampai di situ.',
    stagePart: (stage: number) => `Kosakata · Tahap ${stage}`,
    unitPart: (code: string) => `Kalimat · Unit ${code}`,
    tierPart: (script: string, tier: string) => `${script} · ${tier}`,
    tiers: {
      dasar: 'huruf dasar',
      lanjut: 'dakuten dan huruf gabungan',
    },
    tierScore: (script: string, passed: number, total: number) =>
      `${script}: lulus ${passed} dari ${total} tingkat`,
    kanaTierNote: (script: string, passed: string[], next: string) =>
      `${script}: ${passed.join(', ')} ditandai sudah dipelajari. Lanjutkan dari ${next} di tab Huruf.`,
    stageScore: (stage: number, title: string, correct: number, total: number) =>
      `Tahap ${stage} ${title}: ${correct} dari ${total}`,
    unitScore: (code: string, title: string, correct: number, total: number) =>
      `Unit ${code} ${title}: ${correct} dari ${total}`,
    skipVocab: 'Lewati, mulai dari Unit 1',
    resultTitle: 'Hasil tesmu',
    resultStart: (code: string, title: string) => `Kamu mulai dari Unit ${code}: ${title}`,
    resultBeginner: 'Kita mulai dari awal. Pelan-pelan saja.',
    score: (label: string, correct: number, total: number) =>
      `${label}: ${correct} dari ${total} benar`,
    kanaFromStart:
      'Hurufnya belum lancar, tidak apa-apa. Pelajari pelan-pelan di tab Huruf, sementara itu romaji bantu kamu membaca.',
    kanaFluent: (script: string) => `${script} ditandai sudah kamu kuasai di tab Huruf.`,
    kanaPartial: (count: number, script: string) =>
      `${count} huruf ${script} yang kamu jawab benar ditandai sudah dipelajari, sisanya pelajari di tab Huruf.`,
    skipped: (code: string) =>
      code === '1'
        ? 'Unit 1 ditandai selesai di peta, keping puzzle-nya ikut terkumpul.'
        : `Unit 1 sampai ${code} ditandai selesai di peta, keping puzzle-nya ikut terkumpul.`,
    fromStart: 'Mulai dari awal saja',
    exit: 'Tutup tes',
  },

  skipCelebration: {
    chip: 'Lolos tes awal',
    title: (code: string) => `Langsung ke Unit ${code}!`,
    body: 'Dasar-dasarnya udah kamu kuasai. Ini hadiah khusus buat kamu.',
    rare: 'Kostum langka',
    rareNote: 'Cuma bisa didapat dari tes awal',
    bonus: (count: number) => `+${count} kostum lain juga masuk lemari`,
    bonusMore: (count: number) => `+${count} lagi`,
    wear: (name: string) => `Pakai ${name} dan mulai`,
    start: 'Mulai tanpa kostum',
  },

  lesson: {
    bareChip: 'Tanpa bantuan',
    /** Sapaan Jepang kucing di layar penanda. */
    bareJp: 'がんばって！',
    retryJp: 'もういちど！',
    bareTitle: 'Keren! Siap tanpa bantuan?',
    bareBody: 'Beberapa soal terakhir tampil tanpa romaji, arti, dan suara. Coba ingat sendiri.',
    exitTitle: 'Keluar dari pelajaran?',
    exitBody: 'Progres di pelajaran ini tidak akan disimpan.',
    exitStay: 'Lanjut belajar',
    exitLeave: 'Keluar',
    exitLabel: 'Keluar dari pelajaran',
    progressLabel: 'Progres pelajaran',
    reviewTitle: 'Ulangan',
    combo: (count: number) => `${count} benar berturut-turut`,
    comboLabel: (count: number) => `Kombo x${count}`,
    comboBurst: (count: number) => `Kombo x${count}!`,
    retryChip: 'Tadi salah',
    cardProgress: (current: number, total: number) => `Kartu ${current} dari ${total}`,
    newKana: 'Huruf baru',
    newPattern: 'Pola baru',
    example: 'Contoh kata',
    showRomaji: 'Lihat romaji',
    notAvailable: 'Konten pelajaran ini sedang disiapkan',
    loadFailed: 'Pelajaran gagal dimuat.',
  },

  reward: {
    xpUnit: 'XP',
    streakUnit: 'hari',
    announce: (xp: number, streakUp: boolean) =>
      streakUp ? `Dapat ${xp} XP dan streak bertambah 1 hari` : `Dapat ${xp} XP`,
  },

  comboPop: {
    /** Seruan Jepang di lencana kombo. */
    word: { 5: 'すごい！', 10: 'さいこう！' } satisfies Record<ComboPage, string>,
  },

  questions: {
    L01: 'Pilih bunyi yang benar',
    L01Word: 'Baca kata ini',
    L02: 'Dengarkan, lalu pilih hurufnya',
    L02Sentence: 'Dengarkan, lalu pilih kalimatnya',
    L02Word: 'Dengarkan, lalu pilih katanya',
    L03: 'Apa artinya?',
    L04: 'Pilih terjemahan yang benar',
    kanaPick: 'Pilih huruf yang benar',
    L04Picture: (meaning: string) => `Mana yang artinya “${meaning}”?`,
    kanjiMeaning: 'Apa arti kanji ini?',
    kanjiPick: 'Pilih kanjinya',
    kanjiReading: 'Pilih cara bacanya',
    L05: 'Pasangkan yang cocok',
    L05Hint: 'Ketuk satu di kiri, lalu pasangannya di kanan.',
    L06: 'Terjemahkan kalimat ini',
    L06Kana: 'Susun hurufnya',
    L07: 'Ketik dalam hiragana',
    L07Kata: 'Ketik dalam katakana',
    L07Listen: 'Dengar, lalu ketik',
    L09: 'Isi bagian yang kosong',
    L10: 'Apa artinya?',
    L10New: 'Kenalan dulu, apa artinya?',
    L10Emoji: 'Bahasa Jepangnya yang mana?',
    L08: 'Tulis huruf ini',
    L08Free: 'Tulis dari ingatan',
    traceGuided: 'Mulai dari titik biru, ikuti garis putus-putus sesuai urutan goresan.',
    traceFree: 'Tulis sesuai urutan goresan. Petunjuk muncul kalau kamu kesulitan.',
    traceStroke: (current: number, total: number) => `Goresan ${current} dari ${total}`,
    traceHint: 'Ikuti garis putus-putus dari titik biru.',
    traceDone: 'Rapi!',
    traceArea: (kana: string) => `Area menulis huruf ${kana}`,
    traceSkip: 'Lewati, tidak bisa menulis sekarang',
    blank: 'bagian kosong',
    yourAnswer: 'Jawabanmu',
    answerArea: 'Area jawaban',
    wordBank: 'Potongan kata',
    typeHint: 'Ketik romaji, otomatis jadi hiragana.',
    typeHintKata: 'Ketik romaji, otomatis jadi katakana.',
    keyboardNote: 'Keyboard Jepang di HP-mu juga bisa dipakai.',
    playAudio: 'Putar suara',
    pairsDone: (done: number, total: number) => `${done} dari ${total} pasangan cocok`,
    newKana: 'Huruf baru',
    newWord: 'Kata baru',
    soundsLike: (romaji: string) => `Dibaca "${romaji}"`,
  },

  teach: {
    newKana: 'Huruf baru',
    newKanji: 'Kanji baru',
    newWord: 'Kata baru',
    newPattern: 'Pola baru',
    readAs: 'Dibaca',
    onyomi: 'Bacaan on',
    kunyomi: 'Bacaan kun',
    example: 'Contoh kata',
    breakdown: 'Susunan hurufnya',
    remember: 'Cara ingat',
    gotIt: 'Oke, sudah kenal',
    hint: 'Petunjuk',
    dakutenNote: 'Dua garis kecil (dakuten) membuat bunyinya lebih berat.',
    handakutenNote: 'Lingkaran kecil (handakuten) mengubah bunyi h jadi p.',
    yoonNote: 'Huruf ya, yu, yo yang ditulis kecil melebur jadi satu bunyi.',
    katakanaNote: 'Bunyinya sama dengan huruf hiragana ini.',
  },

  feedback: {
    praise: ['Betul!', 'Mantap!', 'Keren!', 'Hebat!', 'Sip!', 'Pas!', 'Sugoi!'],
    /** Pasangkan tanpa salah sekali pun. */
    sweep: 'Sapu bersih!',
    wrong: 'Belum tepat.',
    correctAnswer: 'Jawaban yang benar:',
    retryMarker: 'Yuk, ulangi yang tadi salah',
    retryBody: 'Yang salah tadi muncul sekali lagi. Setelah itu pelajaranmu selesai.',
    retryCount: (count: number) => `${count} soal diulang`,
    choiceCorrect: 'Jawaban benar',
    choiceWrong: 'Jawaban salah',
    matchDone: 'Semua pasangan cocok!',
    traceDone: 'Urutan goresannya sudah benar.',
    traceRetry:
      'Hurufnya jadi, tapi urutan goresannya masih ada yang keliru. Nanti kita latih lagi.',
  },

  summary: {
    title: 'Pelajaran selesai!',
    reviewTitle: 'Ulangan selesai!',
    testPassed: 'Ulangan unit lulus!',
    testFailed: 'Belum lulus, tinggal sedikit lagi',
    testFailedBody: (score: number) =>
      `Skormu ${score}%, minimal 80% untuk lulus. Coba sekali lagi.`,
    perfectTitle: 'Nilai sempurna!',
    perfectBody: 'Tidak ada satu pun yang salah',
    xp: 'Total XP',
    accuracy: 'Akurasi',
    accuracyPerfect: 'Luar biasa',
    accuracyGood: 'Bagus',
    time: 'Waktu',
    timeFast: 'Kilat',
    score: 'Skor',
    newItems: (parts: string[]) => `${parts.join(' dan ')} baru masuk ulanganmu.`,
    itemCount: (count: number, label: string) => `${count} ${label}`,
    itemLabel: { kana: 'huruf', kanji: 'kanji', vocab: 'kata', pattern: 'pola' },
    noNewItems: 'Tidak ada item baru kali ini.',
    leveledUp: (count: number) => `${count} item naik level`,
    goal: (done: number, target: number) =>
      `${Math.min(done, target)} dari ${target} pelajaran hari ini`,
    goalReached: 'Target hari ini tercapai!',
    streakUp: (days: number) => `Streak ${days} hari`,
    sessionProgress: (done: number, total: number) => `Sesi ${done} dari ${total} selesai`,
    catReady: 'Kucingmu siap tumbuh! Ketuk Lanjut.',
    levelUp: (level: number) => `Kucingmu naik ke Lv ${level}!`,
    badge: 'Lencana baru',
    retryTest: 'Coba lagi',
    backToMap: 'Kembali ke peta',
    slowNext: 'Sesi berikutnya ada tambahan soal ulang biar makin nempel.',
    skipFailedBody: (score: number) =>
      `Skormu ${score}%, minimal 80% untuk melompat. Tenang, pelajari unitnya dari awal juga seru kok.`,
    skipLabel: (code: string) => `Tes lompat unit ${code}`,
  },

  skipStage: {
    button: (stage: number) => `Lompat ke Tahap ${stage}`,
    title: (stage: number) => `Lompat ke Tahap ${stage}?`,
    body: (from: number, to: number) =>
      from === to
        ? `Kerjakan tes berisi materi Tahap ${from}.`
        : `Kerjakan tes berisi materi Tahap ${from} sampai ${to}.`,
    rule: 'Lulus 80%: semua unit yang kamu lewati langsung selesai, kostumnya ikut terbuka, dan kata-katanya masuk ulanganmu.',
    start: 'Mulai tes',
    later: 'Nanti saja',
    label: (stage: number) => `Tes lompat ke Tahap ${stage}`,
    passedLabel: 'Lolos tes lompat',
    passedTitle: (stage: number) => `Selamat datang di Tahap ${stage}!`,
    failedBody: (score: number) =>
      `Skormu ${score}%, minimal 80% untuk melompat. Belajar dari tahap sekarang dulu, nanti coba lagi.`,
  },

  chat: {
    offerChip: 'Ngobrol',
    offerTitle: (name: string) => `Mau coba ngobrol dengan ${name}?`,
    offerBody: (unit: string) =>
      `Pakai kalimat dari Unit ${unit}. Cuma sebentar, sekitar lima giliran.`,
    start: 'Mulai ngobrol',
    later: 'Lain kali',
    title: (name: string) => `Ngobrol dengan ${name}`,
    close: 'Keluar dari obrolan',
    musicOn: 'Nyalakan musik',
    musicOff: 'Matikan musik',
    turn: (index: number, total: number) => `Giliran ${index} dari ${total}`,
    situation: 'Situasi',
    pick: 'Pilih balasanmu',
    typeLabel: 'Ketik balasanmu',
    typePlaceholder: 'ketik di sini',
    typeHint: 'Ketik dengan huruf Latin, nanti jadi hiragana sendiri.',
    send: 'Kirim',
    exact: 'Pas!',
    almost: 'Hampir benar!',
    model: 'Begini cara bilangnya',
    yours: 'Ketikanmu:',
    example: 'Contohnya:',
    doneTitle: 'Obrolan selesai!',
    doneBody: (name: string) => `${name} senang ngobrol denganmu. Sampai nanti!`,
    exitTitle: 'Keluar dari obrolan?',
    exitBody: 'Obrolan ini tidak tersimpan kalau kamu keluar sekarang.',
    exitStay: 'Lanjut ngobrol',
    exitLeave: 'Keluar',
  },

  unitPassed: {
    label: 'Ulangan unit lulus',
    title: (code: string) => `Unit ${code} selesai!`,
    bonus: 'Bonus XP',
    score: 'Skor',
    lessons: 'Pelajaran',
    next: 'Berikutnya',
    nextUnit: 'Lanjut ke unit berikutnya',
    backToMap: 'Kembali ke peta',
    examLabel: 'Ujian tahap lulus',
    examTitle: (stage: number) => `Tahap ${stage} selesai!`,
    units: 'Unit',
  },

  fingerDone: {
    chip: (code: string) => `Unit ${code} · jari paw selesai`,
    title: (finger: number) => `Jari ke-${finger} selesai!`,
    of: (xp: string, target: string) => `${xp} / ${target} XP`,
    levelUp: (level: number) => `Naik ke Lv ${level}!`,
  },

  catGrew: {
    chip: (level: number) => `Kucingmu tumbuh! · Lv ${level}`,
    from: (from: string, to: string) => `${from} → ${to}`,
    title: (age: string) => `Sekarang umurnya ${age}`,
    body: {
      bayi: 'Masih kecil dan penasaran sama semua hal.',
      anak: 'Telinganya makin besar dan ekornya mulai panjang.',
      remaja: 'Ekornya panjang dan tegak. Makin lincah!',
      muda: 'Pipinya makin tembem dan bulu dadanya mulai lebat.',
      dewasa: 'Sudah dewasa dan gagah. Makasih sudah setia belajar bareng.',
    } satisfies Record<CatStage, string>,
    toNext: (stage: string) => `Menuju ${stage.toLowerCase()}`,
  },

  loginPrompt: {
    title: 'Simpan progresmu',
    body: 'Buat akun gratis supaya progres, streak, ulangan, dan kucingmu tetap aman.',
    required: 'Buat akun dulu untuk lanjut ke pelajaran berikutnya.',
    google: 'Lanjut dengan Google',
    email: 'Pakai email',
    later: 'Nanti saja',
    backHome: 'Kembali ke beranda',
  },

  login: {
    title: 'Masuk atau daftar',
    subtitle: 'Gratis dan tanpa langganan. Progres dan kucingmu ikut tersimpan.',
    google: 'Lanjut dengan Google',
    tabs: { daftar: 'Daftar', masuk: 'Masuk' },
    name: 'Nama',
    email: 'Email',
    password: 'Kata sandi',
    passwordHint: 'Minimal 8 karakter',
    showPassword: 'Tampilkan kata sandi',
    hidePassword: 'Sembunyikan kata sandi',
    submitDaftar: 'Buat akun',
    submitMasuk: 'Masuk',
    forgot: 'Lupa kata sandi?',
    forgotSent: 'Atur ulang kata sandi belum tersedia di versi ini.',
    errors: {
      name: 'Isi namamu dulu ya.',
      email: 'Format email belum benar.',
      password: 'Kata sandi minimal 8 karakter.',
    },
    failed: {
      wrongPassword: 'Email atau kata sandinya salah.',
      notConfirmed: 'Emailmu belum dikonfirmasi. Buka dulu tautan yang dikirim ke emailmu.',
      emailTaken: 'Email ini sudah terdaftar. Coba masuk.',
      weakPassword:
        'Kata sandinya terlalu gampang ditebak. Coba yang lebih panjang atau campur angka.',
      rateLimited: 'Terlalu banyak percobaan. Tunggu sebentar, lalu coba lagi.',
      cancelled: 'Masuk dengan Google dibatalkan.',
      signInAgain: 'Emailmu sudah terkonfirmasi. Sekarang masuk pakai email dan kata sandimu.',
      network: 'Koneksinya lagi putus. Cek internetmu, lalu coba lagi.',
      unknown: 'Ada yang tidak beres. Coba lagi sebentar.',
    },
    sentTitle: 'Cek emailmu',
    sentBody: (email: string) =>
      `Tautan konfirmasi sudah dikirim ke ${email}. Buka tautannya di HP atau laptop ini, lalu kamu langsung masuk.`,
    sentBack: 'Kembali',
    perks: ['Progres dan kucingmu tersimpan', 'Gratis, tanpa langganan', 'Tanpa iklan'],
    privacyNote: 'Data akunmu disimpan di perangkat ini dan tidak dikirim ke server.',
    privacyNoteCloud: 'Progresmu disimpan di akun, jadi bisa dilanjutkan di HP atau laptop lain.',
    privacyLink: 'Baca Privasi dan data',
    back: 'Kembali',
  },

  authCallback: {
    connecting: 'Menyambungkan akunmu',
    failedTitle: 'Belum bisa masuk',
    retry: 'Coba lagi',
  },

  home: {
    guestTitle: 'Kamu belum login',
    guestBody: 'Simpan progres dan kucingmu',
    guestAction: 'Masuk',
    dailyGoalProgress: (done: number, goal: number) => `${Math.min(done, goal)} dari ${goal}`,
    dailyGoalLabel: 'pelajaran hari ini',
    dailyGoalAria: (done: number, goal: number) =>
      `Target hari ini: ${done} dari ${goal} pelajaran`,
    dailyGoalReached: 'Target hari ini tercapai!',
    reviewCount: (count: number) => `${count} ulangan`,
    reviewStart: 'Mulai',
    reviewEmpty: 'Ulangan beres',
    reviewEmptyBody: 'Cek lagi nanti.',
    streakLabel: (days: number) => `Streak ${days} hari`,
    xpLabel: (xp: number) => `${formatNumber(xp)} XP`,
    catLabel: (name: string, stage: string, age: string) =>
      `${name}, ${stage.toLowerCase()} umur ${age}`,
    catShort: (months: number) => (months < 12 ? `${months} bln` : `${Math.floor(months / 12)} th`),
    stageBanner: (id: number, stages: number, done: number, total: number) =>
      `Tahap ${id} dari ${stages} · ${done} dari ${total} unit`,
    stageBannerLocked: (id: number, stages: number, total: number) =>
      `Tahap ${id} dari ${stages} · ${total} unit`,
    comingSoon: 'Segera hadir',
    plannedUnits: (count: number) => `Lihat ${count} unit yang disiapkan`,
    guide: (code: string) => `Panduan unit ${code}`,
    unitSub: (code: string, done: number, total: number) =>
      `Unit ${code} · ${done} dari ${total} pelajaran`,
    unitLockedSub: (code: string) => `Unit ${code} · terkunci`,
    unitPassed: 'Lulus',
    locked: 'Terkunci',
    tipStart: 'Mulai',
    tipContinue: 'Lanjut',
    padLocked: 'Setelah 4 pelajaran',
    padReady: 'Mulai',
    padTitle: 'Ulangan unit',
    padPassed: 'Lulus',
    lessonLabel: (index: number, title: string, status: string) =>
      `Pelajaran ${index}, ${title}, ${status}`,
    status: { done: 'selesai', current: 'lanjutkan', locked: 'terkunci' },
    padLabel: (code: string, status: string) => `Ulangan unit ${code}, ${status}`,
    examLabel: (title: string, status: string) => `${title}, ${status}`,
    lessonLocked: 'Selesaikan pelajaran sebelumnya dulu',
    nodeLocked: 'Selesaikan unit sebelumnya dulu',
    testLocked: 'Selesaikan keempat pelajaran dulu',
    examNotReady: 'Ujian tahap sedang disiapkan',
    examLocked: 'Selesaikan semua unit di tahap ini dulu',
    kanaTitle: 'Belajar hiragana di tab Huruf',
    kanaProgress: (count: number, total: number) => `${count} dari ${total} hiragana dipelajari`,
    catOnMap: 'Kucingmu menunggu di samping ulangan unit',
    loadFailed: 'Ada yang tidak beres. Coba lagi ya.',
    loadingLabel: 'Memuat beranda',
    loadingWalk: 'Kucingmu lagi jalan ke petamu',
  },

  lessonCard: {
    position: (code: string, index: number, total: number) =>
      `Unit ${code} · Pelajaran ${index} dari ${total}`,
    session: (current: number, total: number) => `Sesi ${current} dari ${total}`,
    pickSession: 'Pilih sesi',
    sessionNumber: (value: number) => `Sesi ${value}`,
    questions: (count: number) => `${count} soal`,
    minutes: (value: number) => `±${value} menit`,
    start: (xp: number) => `Mulai · +${xp} XP`,
    replay: 'Ulangi · +10 XP',
    testTitle: 'Ulangan unit',
    testBody: 'Campuran semua soal di unit ini. Lulus minimal 80%.',
    unitGoal: 'Tujuan unit',
    lessonsTitle: 'Pelajaran',
    status: { done: 'Selesai', current: 'Berikutnya', locked: 'Terkunci' },
    notReady: 'Konten unit ini sedang disiapkan',
    skip: 'Sudah paham? Lompati unit ini',
    skipBody: 'Tes 16 soal campur. Lulus 80%, unitnya dianggap selesai.',
  },

  lessonKind: {
    huruf: 'Huruf baru',
    kata: 'Kosakata',
    pola: 'Pola kalimat',
    dengar: 'Dengar',
    cerita: 'Cerita',
    campur: 'Latihan campuran',
  } satisfies Record<LessonKind, string>,

  streak: {
    title: (days: number) => (days > 0 ? `${days} hari berturut-turut` : 'Belum ada streak'),
    body: 'Capai target harian setiap hari supaya jejakmu tidak putus.',
    week: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'],
    today: 'Hari ini',
    longest: (days: number) => `Rekor terpanjang ${days} hari`,
    met: 'target tercapai',
    notMet: 'belum',
  },

  review: {
    title: 'Ulangan',
    body: 'Yang sudah kamu pelajari muncul lagi di waktu yang pas, supaya tidak lupa.',
    readyNow: 'Siap diulang sekarang',
    count: (count: number) => `${count} item`,
    estimate: (minutes: number, xp: number) => `Sekitar ${minutes} menit · +${xp} XP`,
    doneTitle: 'Semua beres',
    startLearning: 'Mulai belajar',
    levelShort: (level: number) => `Lv ${level}`,
    levelBar: (level: number, count: number) => `Level ${level}: ${count} item`,
    ready: (count: number) => `${count} item siap diulang`,
    groups: { kana: 'Huruf', vocab: 'Kosakata', pattern: 'Pola kalimat', kanji: 'Kanji' },
    start: 'Mulai ulangan',
    sessionSize: (count: number) => `Satu sesi berisi ${count} item`,
    empty: 'Semua ulangan beres. Cek lagi nanti ya.',
    next: (count: number, when: string) => `Ulangan berikutnya: ${count} item ${when}`,
    inHours: (hours: number) => (hours <= 1 ? 'dalam 1 jam' : `dalam ${hours} jam`),
    inDays: (days: number) => `dalam ${days} hari`,
    nothingYet: 'Belum ada yang bisa diulang. Selesaikan satu pelajaran dulu.',
    levels: 'Tingkat hafalan',
    levelName: (level: number) => (level >= 6 ? 'Dikuasai' : `Level ${level}`),
    itemCount: (count: number) => `${count} item`,
    practiceTitle: 'Latihan pilihan',
    practiceDone: 'Latihan selesai!',
    modes: {
      weak: { name: 'Kata lemah', detail: 'Yang paling sering salah' },
      listen: { name: 'Latihan dengar', detail: 'Dengar, lalu pilih katanya' },
      bare: { name: 'Tanpa bantuan', detail: 'Tanpa romaji dan suara' },
      pairs: { name: 'Pasangkan cepat', detail: '3 ronde mencocokkan kata' },
    },
    modeCount: (count: number) => `${count} soal`,
    modeLocked: (count: number) => `Buka setelah ${count} kata dipelajari`,
    wordsTitle: 'Kosakatamu',
    wordsCount: (count: number) => `${count} dipelajari`,
    filters: { all: 'Semua', vocab: 'Kata', pattern: 'Pola', weak: 'Lemah' },
    filterLabel: 'Saring kosakata',
    wordsEmpty: 'Belum ada yang cocok di sini.',
    showAll: (count: number) => `Lihat semua (${count})`,
    showLess: 'Lihat lebih sedikit',
    listenTo: (word: string) => `Dengar ${word}`,
    levelOf: (level: number) => (level >= 6 ? 'Dikuasai' : `Level ${level} dari 6`),
  },

  profile: {
    guest: 'Tamu',
    guestBody: 'Buat akun supaya progres dan kucingmu aman.',
    createAccount: 'Buat akun',
    joined: (month: string, provider: string) => `Bergabung ${month} · ${provider}`,
    provider: { google: 'Google', email: 'Email' },
    settings: 'Pengaturan',
    catTitle: (name: string, stage: string, age: string) =>
      `${name}, ${stage.toLowerCase()} · ${age}`,
    stats: {
      streak: 'Hari streak',
      xp: 'Total XP',
      words: 'Kata dipelajari',
    },
    chartTitle: 'XP 7 hari',
    chartTotal: (xp: number) => `${formatNumber(xp)} XP minggu ini`,
    chartLabel: (day: string, xp: number) => `${day}: ${xp} XP`,
    badgesTitle: 'Lencana',
    badgesCount: (got: number, total: number) => `${got} dari ${total}`,
    badgeLocked: 'belum didapat',
    guestNote: 'Progres belum tersimpan',
    goalChip: (name: string) => `Target ${name.toLowerCase()}`,
    journeyTitle: 'Perjalanan belajar',
    journeyStage: (id: number, count: number) => `Tahap ${id} dari ${count}`,
    journeyUnits: (done: number, total: number) => `${done} dari ${total} unit`,
    journeyKana: (count: number, total: number) => `${count} dari ${total} huruf`,
    journeyKanji: (count: number) => `${count} kanji`,
    journeyFinish: (goal: string, month: string) =>
      `Dengan target ${goal.toLowerCase()}, semua unit selesai sekitar ${month}.`,
    journeyDone: 'Semua unit sudah selesai. Terus ulangi biar makin nempel!',
    activityTitle: 'Aktivitas',
    weekCount: (days: number) => `${days} hari aktif minggu ini`,
    seeMonth: 'Lihat progres bulananmu',
    monthTitle: 'Progres bulananmu',
    seeBadges: 'Lihat semua lencana',
    calendarTitle: 'Kalender',
    calendarCount: (days: number) => `${days} hari aktif`,
    calendarDay: (date: string, active: boolean) =>
      `${date}, ${active ? 'belajar' : 'tidak belajar'}`,
    calendarWeek: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'],
    calendarLabel: 'Hari belajar dalam lima minggu terakhir',
    pet: (cat: string) => `${cat}. Ketuk untuk mengelus`,
    greetings: {
      morning: { jp: 'おはよう！', romaji: 'ohayō', id: 'Selamat pagi' },
      day: { jp: 'こんにちは！', romaji: 'konnichiwa', id: 'Selamat siang' },
      evening: { jp: 'こんばんは！', romaji: 'konbanwa', id: 'Selamat malam' },
      night: { jp: 'おやすみ…', romaji: 'oyasumi', id: 'Selamat tidur' },
    } satisfies Record<DayPart, BubbleLine>,
    greetName: (greeting: string, name: string | null) =>
      name ? `${greeting}, ${name}!` : `${greeting}!`,
    goalDone: { jp: 'すごい！', romaji: 'sugoi', id: 'Target hari ini tercapai!' } as BubbleLine,
    reactions: {
      atum: [
        { jp: 'がんばろう！', romaji: 'ganbarō', id: 'Ayo semangat!' },
        { jp: 'よし！', romaji: 'yoshi', id: 'Oke, siap!' },
        { jp: 'もういっかい！', romaji: 'mō ikkai', id: 'Sekali lagi!' },
        { jp: 'できた！', romaji: 'dekita', id: 'Berhasil!' },
      ],
      miko: [
        { jp: 'ねむい…', romaji: 'nemui', id: 'Ngantuk…' },
        { jp: 'ごろごろ', romaji: 'gorogoro', id: 'Rrrr… (mendengkur)' },
        { jp: 'あとでね', romaji: 'ato de ne', id: 'Nanti ya' },
        { jp: 'ふわぁ', romaji: 'fuwaa', id: 'Hoaam' },
      ],
      ace: [
        { jp: 'いくよ！', romaji: 'iku yo', id: 'Ayo, gas!' },
        { jp: 'はやく！', romaji: 'hayaku', id: 'Cepetan!' },
        { jp: 'よゆう！', romaji: 'yoyū', id: 'Gampang!' },
        { jp: 'あそぼう！', romaji: 'asobō', id: 'Main yuk!' },
      ],
      mochi: [
        { jp: 'だっこ！', romaji: 'dakko', id: 'Gendong, dong!' },
        { jp: 'もっとなでて！', romaji: 'motto nadete', id: 'Elus lagi!' },
        { jp: 'いっしょにいて', romaji: 'issho ni ite', id: 'Temenin aku terus' },
        { jp: 'にゃーん', romaji: 'nyān', id: 'Meong~' },
      ],
    } satisfies Record<MascotId, BubbleLine[]>,
    love: { jp: 'だいすき！', romaji: 'daisuki', id: 'Sayang kamu!' } as BubbleLine,
    petHint: { jp: 'なでて！', romaji: 'nadete', id: 'Elus aku, dong!' } as BubbleLine,
  },

  badges: {
    'langkah-pertama': { name: 'Langkah Pertama', requirement: 'Selesaikan pelajaran pertama' },
    'unit-pertama': { name: 'Unit Pertama', requirement: 'Lulus ulangan unit pertama' },
    'anak-kucing': { name: 'Anak Kucing', requirement: 'Kucingmu tumbuh jadi anak kucing (Lv 3)' },
    'streak-7': { name: 'Seminggu Penuh', requirement: 'Streak 7 hari' },
    'penakluk-kana': { name: 'Penakluk Kana', requirement: 'Pelajari semua hiragana dan katakana' },
    'siap-ke-jepang': { name: 'Siap ke Jepang', requirement: 'Lulus Ujian Tahap 1' },
    'jago-waktu': { name: 'Jago Waktu', requirement: 'Lulus Ujian Tahap 2' },
    'aktif-harian': { name: 'Aktif Setiap Hari', requirement: 'Lulus Ujian Tahap 3' },
    'jago-cerita': { name: 'Jago Bercerita', requirement: 'Lulus Ujian Tahap 4' },
    penjelajah: { name: 'Penjelajah Jepang', requirement: 'Lulus Ujian Tahap 5' },
    'ahli-bentuk-te': { name: 'Ahli Bentuk Te', requirement: 'Lulus Ujian Tahap 6' },
    pemimpi: { name: 'Pemimpi Besar', requirement: 'Lulus Ujian Tahap 7' },
    'siap-n5': { name: 'Tamat Semua Tahap', requirement: 'Lulus Ujian Tahap 8' },
  } satisfies Record<BadgeId, { name: string; requirement: string }>,

  words: {
    heading: 'Koleksi kata',
    subtitle: 'Kata benda bergambar dari tiap unit. Progresnya terpisah dari pelajaran di peta.',
    count: (count: number, total: number) => `${count} dari ${total} kata dipelajari`,
    mastered: (count: number) => `${count} dikuasai`,
    learn: 'Pelajari kata',
    allLearned: 'Semua kata sudah kamu kumpulkan',
    practice: 'Latihan',
    practiceEmpty: 'Latihan terbuka setelah kamu mempelajari beberapa kata',
    section: (code: string, title: string) => `Unit ${code} · ${title}`,
    legend: 'Titik terisi saat levelnya naik. Bintang emas berarti dikuasai.',
    cellLabel: (word: string, meaning: string, status: string) => `${word}, ${meaning}, ${status}`,
    notLearned: 'Belum dipelajari',
    level: (level: number) => (level >= 6 ? 'Dikuasai' : `Level ${level} dari 6`),
    flip: 'Balik kartu',
    flipBack: 'Lihat depan',
    learnLabel: 'Pelajari kata',
    practiceLabel: 'Latihan kata',
    learnDone: 'Kata baru terkumpul!',
    practiceDone: 'Latihan selesai!',
    practiceCount: (count: number) => `${count} soal latihan`,
    showMore: (units: number) => `Lihat ${units} unit berikutnya`,
  },

  kana: {
    title: 'Huruf',
    body: 'Ketuk huruf untuk mendengar dan melihat contoh kata.',
    tabs: { hira: 'Hiragana', kata: 'Katakana', kanji: 'Kanji' },
    mastered: (count: number, total: number) => `${count} dari ${total} huruf dikuasai`,
    sections: {
      gojuon: 'Dasar · Gojūon',
      dakuten: 'Dakuten dan handakuten',
      yoon: 'Bunyi gabungan · Yōon',
    },
    notLearned: 'Belum dipelajari',
    level: (level: number) => (level >= 6 ? 'Dikuasai' : `Level ${level} dari 6`),
    cellLabel: (kana: string, romaji: string, status: string) => `${kana}, ${romaji}, ${status}`,
    example: 'Contoh kata',
    noExample: 'Contoh kata muncul setelah huruf-hurufnya kamu pelajari.',
    legend: 'Jari terisi saat levelnya naik. Bantalan penuh berarti dikuasai.',
    heading: (script: string) => `Ayo belajar ${script.toLowerCase()}!`,
    subtitle: 'Kenali bentuk dan bunyi hurufnya lewat latihan singkat.',
    learnedCount: (count: number, total: number) => `${count} dari ${total} huruf dipelajari`,
    masteredCount: (count: number) => `${count} dikuasai`,
    learn: 'Pelajari huruf',
    learnNext: 'Berikutnya',
    allLearned: 'Semua huruf sudah kamu pelajari',
    practiceTitle: 'Latihan',
    practiceEmpty: 'Latihan terbuka setelah kamu belajar beberapa huruf',
    learnLabel: (script: string) => `Pelajari ${script.toLowerCase()}`,
    practiceLabel: (script: string) => `Latihan ${script.toLowerCase()}`,
    learnDone: 'Huruf baru dipelajari!',
    practiceDone: 'Latihan selesai!',
    practiceCount: (count: number) => `${count} soal latihan`,
    beta: 'BETA',
    betaNote:
      'Kanji masih versi beta. Kanji dikelompokkan per unit, mulai dari Tahap 2, sesuai kata berkanji yang muncul di pelajaran.',
    kanjiHeading: 'Ayo kenalan sama kanji!',
    kanjiSubtitle: 'Arti, cara baca, dan contoh katanya. Dua kanji tiap sesi.',
    kanjiCount: (count: number, total: number) => `${count} dari ${total} kanji dipelajari`,
    kanjiSection: (code: string, title: string) => `Unit ${code} · ${title}`,
    learnKanji: 'Pelajari kanji',
    allKanjiLearned: 'Semua kanji yang ada sudah kamu pelajari',
    practiceKanjiEmpty: 'Latihan terbuka setelah kamu belajar beberapa kanji',
    learnKanjiDone: 'Kanji baru dipelajari!',
  },

  settings: {
    title: 'Pengaturan',
    back: 'Kembali ke profil',
    goal: 'Target harian',
    goalNames: { 1: 'Santai', 2: 'Normal', 4: 'Serius' },
    learning: 'Belajar',
    romaji: 'Bantuan romaji',
    romajiBody: 'Otomatis: romaji hilang untuk huruf yang sudah kamu kuasai di tab Huruf.',
    romajiModes: { auto: 'Otomatis', always: 'Selalu', never: 'Sembunyikan' },
    appearance: 'Tampilan',
    theme: 'Mode gelap',
    themeBody: 'Ikuti HP: berganti sendiri sesuai mode gelap di perangkatmu.',
    themeModes: { system: 'Ikuti HP', light: 'Terang', dark: 'Gelap' },
    autoAudio: 'Putar audio otomatis',
    voice: 'Jenis suara',
    voiceBody: (name: string) =>
      `Rekaman: suara atum yang sama di semua perangkat. Perangkat: suara bawaan HP atau browser (${name}).`,
    voiceNoDevice: 'Rekaman suara atum, sama di semua perangkat.',
    voiceModes: { recorded: 'Rekaman', device: 'Perangkat' },
    sfx: 'Efek suara',
    music: 'Musik obrolan',
    musicBody: 'Jazz pelan saat kamu ngobrol dengan kucing lain.',
    haptics: 'Getaran',
    hapticsBody: 'Getar singkat saat selesai belajar, lulus unit, dan saat kucingmu tumbuh.',
    hapticsUnsupported:
      'Browser ini belum mendukung getaran, misalnya Safari di iPhone. Di HP Android getarannya jalan.',
    furigana: 'Furigana',
    furiganaBody:
      'Cara baca di atas kanji selalu tampil, kecuali di soal yang menguji cara bacanya.',
    account: 'Akun',
    accountGuest: 'Tamu, belum terhubung',
    accountLinked: (provider: string, name: string) => `Terhubung dengan ${provider} · ${name}`,
    linkAccount: 'Buat akun',
    signOut: 'Keluar',
    signOutTitle: 'Keluar dari akun?',
    signOutBody: 'Keluar akan menghapus semua progres dan pengaturan di perangkat ini.',
    signOutBodyCloud:
      'Progresmu tetap tersimpan di akun. Di perangkat ini datanya dihapus sampai kamu masuk lagi.',
    deleteAccount: 'Hapus akun',
    deleteTitle: 'Hapus akun dan semua progres?',
    deleteBody:
      'Akun, kucing, streak, dan semua progresmu dihapus permanen dari server dan perangkat ini. Ini tidak bisa dibatalkan.',
    deleteConfirm: 'Hapus permanen',
    deleteFailed: 'Akunnya belum bisa dihapus. Cek koneksimu, lalu coba lagi.',
    accountActive: 'Aktif',
    admin: 'Admin',
    adminBody:
      'Akun ini bisa membuka semua pelajaran, ulangan, ujian, dan obrolan. Di kartu pelajaran kamu bisa memilih sesinya.',
    adminChats: 'Obrolan per unit',
    demoActive: (name: string) => `Kamu sedang memakai data demo (${name}). Akunmu tetap aman.`,
    backToAccount: 'Kembali ke akunku',
    adminChatUnit: (code: string) => `Unit ${code}`,
    adminDemoNote:
      'Preset demo hanya mengganti data di perangkat ini. Muat ulang halaman untuk kembali ke akunmu.',
    demo: 'Mode demo',
    catLab: 'Lihat gerak kucing',
    demoBody: 'Ganti status pengguna untuk mencoba alur lain.',
    demoNote: 'Hanya tampil di versi pengembangan atau dengan\u00a0?demo=1',
    aboutTitle: 'Tentang atum',
    sourcesTitle: 'Sumber materi dan lisensi',
    privacyTitle: 'Privasi dan data',
    presets: {
      baru: { name: 'Pengguna baru', detail: 'Belum onboarding, mulai dari layar sambutan' },
      tamu: {
        name: 'Tamu setelah sesi pertama',
        detail: 'Sesi pertama Unit 1 selesai, belum login',
      },
      aktif: { name: 'Pelajar aktif', detail: 'Unit 3, streak 6 hari, 300 XP, 12 ulangan' },
      ulanganKosong: {
        name: 'Ulangan kosong',
        detail: 'Seperti pelajar aktif, antrean ulangan kosong',
      },
      hampirTumbuh: {
        name: 'Kucing hampir tumbuh',
        detail: '60 XP, selesaikan satu sesi untuk melihat kucing tumbuh',
      },
      siapUjian: {
        name: 'Siap ujian tahap',
        detail: 'Unit 1 dan 2 lulus, Ujian Tahap 1 terbuka',
      },
      mulaiKanji: {
        name: 'Mulai kanji',
        detail: 'Tahap 1 lulus, siap Unit 3 dengan kanji pertama',
      },
      mulaiTahap3: {
        name: 'Mulai Tahap 3',
        detail: 'Tahap 1 dan 2 selesai, siap memberi dan menerima di Unit 5',
      },
      mulaiTahap8: {
        name: 'Mulai Tahap 8',
        detail: 'Tahap 1 sampai 7 selesai, tinggal satu tahap terakhir',
      },
      ujiStatus: { name: 'Uji status', detail: 'Beranda memuat lalu gagal' },
    },
    reset: 'Reset semua data',
    resetDone: 'Semua data dihapus.',
    about: 'Tentang',
    on: 'Aktif',
    off: 'Nonaktif',
  },

  about: {
    back: 'Kembali',
    version: (version: string) => `Versi ${version}`,
    updated: 'Diperbarui 16 Oktober 2026',
    copyright: '© 2026 atum',
    seeAlso: 'Lihat juga',

    title: 'Tentang atum',
    whatTitle: 'Apa itu atum',
    whatBody: [
      'atum adalah aplikasi web untuk belajar bahasa Jepang dari nol, dibuat khusus untuk penutur bahasa Indonesia.',
      'Materinya disusun bertahap, mulai dari huruf hiragana dan katakana, kosakata sehari-hari, sampai pola kalimat dasar untuk percakapan sehari-hari.',
    ],
    howTitle: 'Cara belajarnya',
    how: [
      {
        title: 'Sesi singkat',
        body: 'Tiap sesi berisi paling banyak 3 kata baru dan sekitar 12 soal, kebanyakan berupa kalimat. Cukup 5 sampai 10 menit.',
      },
      {
        title: 'Ulangan tepat waktu',
        body: 'Kata yang mulai terlupa muncul lagi di waktu yang pas, jadi hafalanmu lebih awet.',
      },
      {
        title: 'Huruf punya jalurnya sendiri',
        body: 'Hiragana dan katakana, lengkap dengan latihan menulis, serta kanji (beta) dipelajari di tab Huruf.',
      },
      {
        title: 'Teman yang ikut tumbuh',
        body: 'Kucing pilihanmu ikut besar setiap kali kamu belajar.',
      },
    ],
    curriculumTitle: 'Urutan materi',
    curriculumBody: [
      'Urutan pola kalimat di atum mengikuti 25 bab buku Minna no Nihongo Shokyu I, buku pelajaran bahasa Jepang dasar yang banyak dipakai di kelas dan lembaga kursus. Satu atau dua bab dirangkum jadi satu unit, sehingga ada 16 unit dalam 8 tahap.',
      'Kalimat contoh, kosakata, penjelasan pola, dan soal latihannya ditulis sendiri oleh tim atum, lalu dipadukan dengan cara belajar atum: sesi singkat, ulangan tepat waktu, dan latihan tanpa bantuan di akhir sesi.',
      'Minna no Nihongo adalah merek dagang 3A Corporation. atum tidak berafiliasi dengan 3A Corporation dan tidak memuat teks, gambar, atau audio dari buku itu.',
    ],
    freeTitle: 'Gratis sepenuhnya',
    freeBody:
      'Semua materi di atum bisa kamu pakai secara gratis. Tidak ada langganan dan tidak ada biaya tersembunyi.',
    releaseTitle: 'Isi versi ini',
    release: [
      'Tahap 1 sampai 8 sudah lengkap: 16 unit yang mengikuti bab 1 sampai 25, ulangan tiap unit, dan ujian tiap tahap.',
      'Semua huruf hiragana dan katakana sudah bisa dipelajari, begitu pula 75 kanji dasar (beta).',
    ],
    releaseNext:
      'Lanjutan materi dari Minna no Nihongo Shokyu II akan menyusul sebagai dunia baru, terpisah dari peta yang sekarang.',

    sourcesTitle: 'Sumber materi dan lisensi',
    sourcesIntro:
      'Berikut semua karya yang dipakai di atum, lengkap dengan pembuat dan lisensinya. Karya pihak lain dipakai sesuai syarat lisensi masing-masing.',
    fields: {
      use: 'Dipakai untuk',
      by: 'Pembuat',
      license: 'Lisensi',
      changes: 'Perubahan',
    },
    sources: [
      {
        title: 'Materi pelajaran',
        use: 'Kosakata, kalimat contoh, penjelasan pola kalimat, dan soal latihan.',
        by: 'Tim atum',
        license: 'Hak cipta atum',
      },
      {
        title: 'Acuan urutan materi',
        use: 'Urutan pola kalimat dan tema kosakata tiap bab, sebagai acuan menyusun unit.',
        by: 'Minna no Nihongo Shokyu I, 3A Corporation',
        license:
          'Hanya urutan babnya yang diacu. Tidak ada teks, gambar, atau audio dari buku yang dipakai.',
      },
      {
        title: 'Maskot dan ilustrasi',
        use: 'Atum, Miko, Ace, Mochi, logo, dan ikon aplikasi.',
        by: 'Tim atum',
        license: 'Hak cipta atum',
      },
      {
        title: 'KanjiVG',
        use: 'Bentuk dan urutan goresan 142 huruf hiragana dan katakana untuk latihan menulis.',
        by: 'Ulrich Apel dan para kontributor KanjiVG',
        license: 'CC BY-SA 3.0',
        changes:
          'Data diubah ke format JSON dan hanya memuat huruf kana. Data turunan ini dibagikan dengan lisensi yang sama.',
        links: ['kanjivg', 'ccBySa'],
      },
      {
        title: 'Plus Jakarta Sans',
        use: 'Semua teks Latin di aplikasi.',
        by: 'Tokotype',
        license: 'SIL Open Font License 1.1',
        links: ['ofl'],
      },
      {
        title: 'Emoji dan huruf Jepang',
        use: 'Gambar pada soal dan tampilan teks bahasa Jepang.',
        by: 'Font bawaan perangkatmu',
        license: 'Tidak disertakan di atum, ditampilkan langsung oleh perangkat.',
      },
    ],
    voicePack: {
      title: 'Suara',
      use: 'Rekaman cara baca semua kata dan kalimat bahasa Jepang.',
      by: 'Model suara Kokoro-82M (suara jf_alpha) oleh hexgrad',
      license: 'Apache License 2.0',
      changes:
        'Rekaman dibuat dari teks atum dengan model ini, lalu ujungnya dirapikan dan kerasnya disamakan.',
      links: ['kokoro', 'apache'] as const,
    },
    voiceDevice: {
      title: 'Suara cadangan',
      use: 'Membacakan teks yang belum punya rekaman, atau semua teks kalau kamu memilih suara Perangkat di Pengaturan.',
      by: 'Mesin suara (text to speech) bawaan perangkat atau browser',
      license: 'Tidak disertakan di atum, diputar langsung oleh perangkat.',
    },
    links: {
      kanjivg: 'Situs KanjiVG',
      ccBySa: 'Lisensi CC BY-SA 3.0',
      ofl: 'Lisensi SIL OFL 1.1',
      kokoro: 'Halaman model Kokoro',
      apache: 'Lisensi Apache 2.0',
    },

    privacyTitle: 'Privasi dan data',
    privacySummary:
      'Singkatnya, data belajarmu tersimpan di perangkat ini. Kalau kamu membuat akun, data itu juga disimpan di server supaya bisa dilanjutkan di perangkat lain.',
    privacyFacts: ['Akun bisa dihapus', 'Tanpa iklan', 'Analitik anonim'],
    privacy: [
      {
        title: 'Data yang disimpan',
        body: 'Nama dan email kalau kamu membuat akun, jawaban saat pertama kali memulai (tujuan belajar, target harian, dan kemampuan huruf), kucing yang kamu adopsi, progres belajar (pelajaran, XP, streak, dan hasil ulangan), serta pengaturan aplikasi. Kalau kamu masuk dengan Google, atum hanya menerima nama dan alamat email dari akun Google tersebut, tanpa kata sandi.',
      },
      {
        title: 'Tempat penyimpanan',
        body: 'Tanpa akun, semua data disimpan di penyimpanan browser pada perangkat ini dan tidak dikirim ke mana pun. Setelah kamu masuk atau membuat akun, data yang sama juga disimpan di server Supabase yang dipakai atum (wilayah Seoul, Korea Selatan), supaya progresmu tidak hilang dan bisa dilanjutkan di perangkat lain. Setiap akun hanya bisa membaca dan mengubah datanya sendiri.',
      },
      {
        title: 'Suara',
        body: 'Kalau atum sudah punya rekaman untuk sebuah teks, suaranya diputar langsung dari rekaman itu. Kalau belum, teks bahasa Jepang dibacakan mesin suara di perangkat atau browsermu. Di sebagian browser, mesin suara ini disediakan oleh penyedia browser dan bisa memproses teks tersebut di server mereka.',
      },
      {
        title: 'Iklan dan analitik',
        body: 'atum tidak memakai iklan maupun cookie pelacak. Untuk mengetahui halaman mana yang paling sering dibuka, atum memakai Vercel Web Analytics yang menghitung kunjungan secara anonim dan tanpa cookie. Yang tercatat hanyalah halaman yang dibuka, situs asal kunjungan, negara, serta jenis perangkat, browser, dan sistem operasi. Nama, email, jawaban, dan progres belajar tidak pernah dikirim.',
      },
      {
        title: 'Hak kamu',
        body: 'Kamu bisa melihat progresmu di Profil, mengubah target dan pengaturan lain di Pengaturan, serta menghapus akun dan semua datamu kapan saja.',
      },
      {
        title: 'Menghapus data',
        body: 'Untuk menghapus akun beserta semua progres di server, buka Pengaturan, lalu pilih Hapus akun. Penghapusan ini permanen. Kalau kamu hanya memilih Keluar, data di perangkat ini dihapus, tetapi progres di akunmu tetap tersimpan. Tanpa akun, data juga terhapus kalau kamu membersihkan data situs di pengaturan browser.',
      },
      {
        title: 'Perubahan kebijakan',
        body: 'Kalau cara atum menyimpan atau memakai datamu berubah, halaman ini akan diperbarui lebih dulu beserta tanggal berlakunya.',
      },
    ],
    privacyEffective: 'Berlaku sejak 26 September 2026',
  },

  status: {
    loadFailed: 'Ada yang tidak beres. Coba lagi ya.',
  },

  catLab: {
    title: 'Gerak kucing',
    chip: 'Prototipe',
    body: 'Kucing sekarang bergerak per bagian: ekor, telinga, kepala, mata, dan tangan.',
    autoplay: 'Putar semua ekspresi',
    reducedMotion:
      'HP-mu sedang memakai pengaturan "kurangi gerakan", jadi kucing tampil diam. Matikan pengaturan itu untuk melihat gerakannya.',
    petHint: 'Ketuk kucing untuk mengelus.',
    mood: 'Ekspresi',
    moods: {
      idle: 'Diam',
      happy: 'Senang',
      cheer: 'Bersorak',
      sad: 'Sedih',
      sleep: 'Tidur',
    } satisfies Record<CatMood, string>,
    compare: 'Empat kucing',
    stage: 'Bentuk',
    costume: 'Kostum',
    noCostume: 'Tanpa kostum',
    stages: 'Semua bentuk',
    combo: 'Pop kombo',
    comboBody: 'Putar pop kombo dengan kucingmu, kostum, dan bentuk yang dipilih di atas.',
    comboPlay: (count: number) => `Putar kombo x${count}`,
    puzzle: 'Pop keping puzzle',
    puzzleBody: 'Putar popup keping di akhir sesi dengan kostum yang dipilih di atas.',
    puzzleFirst: 'Keping pertama',
    puzzleLast: 'Keping terakhir',
  },

  mascots: {
    atum: {
      name: 'Atum',
      trait: 'Rajin',
      body: 'Paling semangat kalau diajak belajar, dan nggak pernah lupa target harianmu.',
    },
    miko: {
      name: 'Miko',
      trait: 'Mager',
      body: 'Hobinya rebahan. Tapi tiap kamu belajar, dia tetap setia nemenin.',
    },
    ace: {
      name: 'Ace',
      trait: 'Lincah',
      body: 'Kucing bengal yang nggak bisa diam. Paling cepat nyamber jawaban, habis itu ngajak main.',
    },
    mochi: {
      name: 'Mochi',
      trait: 'Manja',
      body: 'Putih empuk kayak mochi dan selalu minta dielus. Tiap kamu belajar, dia nempel terus di sampingmu.',
    },
  } satisfies Record<MascotId, { name: string; trait: string; body: string }>,

  costumes: {
    onigiri: { name: 'Onigiri', line: 'Nasi kepal isi umeboshi. Jangan digigit.' },
    maneki: { name: 'Maneki-neko', line: 'Kucing pemanggil teman baru.' },
    'jam-weker': { name: 'Jam weker', line: 'Kring! Waktunya belajar.' },
    katak: { name: 'Katak', line: 'Paling semangat kalau hari hujan.' },
    bebek: { name: 'Anak bebek', line: 'Ngintil terus di belakang keluarganya.' },
    daruma: { name: 'Daruma', line: 'Lambang pantang menyerah.' },
    samurai: { name: 'Samurai', line: 'Zirah buat yang lolos tes awal melewati Tahap 1.' },
    shinkansen: {
      name: 'Shinkansen',
      line: 'Melaju 300 km per jam, tetap sampai sekolah tepat waktu.',
    },
    shiba: { name: 'Shiba', line: 'Selalu semangat kalau diajak main.' },
    happi: { name: 'Happi', line: 'Jaket festival buat yang aktif setiap hari.' },
    sakura: { name: 'Sakura', line: 'Indah, tenang, dan cuma mekar sebentar.' },
    tanuki: { name: 'Tanuki', line: 'Jago menyamar, tapi ekornya selalu ketahuan.' },
    'teru-teru': { name: 'Teru teru bozu', line: 'Digantung di jendela supaya besok cerah.' },
    pinguin: { name: 'Penguin', line: 'Kanan, kiri, tetap jalan lurus.' },
    ramen: { name: 'Ramen', line: 'Satu mangkuk, kuahnya sampai habis.' },
    penyihir: { name: 'Penyihir', line: 'Topinya runcing, tongkatnya selalu dibawa.' },
    dokter: { name: 'Dokter', line: 'Periksa dulu, baru minum obat.' },
    koki: { name: 'Koki', line: 'Pertama cuci tangan, lalu mulai masak.' },
    kado: { name: 'Kado', line: 'Isinya kejutan dari teman.' },
    unicorn: { name: 'Unicorn', line: 'Teman ngobrol yang paling santai.' },
    wisuda: { name: 'Toga wisuda', line: 'Selamat, semua unit sudah kamu tamatkan!' },
    ninja: { name: 'Ninja', line: 'Bisa ke mana saja tanpa nyasar.' },
    naga: { name: 'Naga', line: 'Penguasa semua bentuk te.' },
    kitsune: { name: 'Kitsune', line: 'Rubah penjaga kuil yang suka mengabulkan keinginan.' },
    raja: { name: 'Raja', line: 'Mahkota buat yang menamatkan semua tahap.' },
  } satisfies Record<CostumeId, { name: string; line: string }>,

  wardrobe: {
    title: 'Lemari',
    back: 'Kembali ke Profil',
    intro:
      'Tiap tahap punya 3 kostum. Keping puzzle muncul di akhir sebagian besar sesi pelajaran, dan kostum terbuka begitu 6 kepingnya lengkap.',
    worn: (name: string) => `Dipakai: ${name}`,
    none: 'Tanpa kostum',
    takeOff: 'Lepas kostum',
    shelf: (stage: number, title: string) => `Tahap ${stage} · ${title}`,
    count: (owned: number, total: number) => `${owned} dari ${total}`,
    secret: 'Rahasia',
    placement: 'Lolos tes awal',
    pieces: (count: number, total: number) => `${count}/${total} keping`,
    wear: (name: string) => `Pakai kostum ${name}`,
    wearing: (name: string) => `Kostum ${name}, sedang dipakai`,
    lockedLabel: (where: string) => `Kostum rahasia, ${where}`,
    entry: 'Lemari kostum',
    entryBody: (count: number) =>
      count > 0 ? `${count} kostum terkumpul` : 'Kumpulkan kostum dari tiap tahap',
  },

  puzzle: {
    title: (count: number) => `Dapat ${count} keping puzzle`,
    complete: 'Kostum lengkap!',
    subtitle: (stage: number) => `Kostum Tahap ${stage}`,
    full: 'Kostum lengkap! Sudah masuk lemari.',
    alt: (count: number, total: number) => `Puzzle kostum, ${count} dari ${total} keping terpasang`,
    reward: 'Kostum tahap ini',
    secret: 'Masih rahasia',
    progress: (count: number, total: number) => `${count} dari ${total} keping`,
    owned: 'Sudah ada di lemari',
    skipHint: 'Lulus tes lompat langsung dapat semua keping unit ini.',
  },

  costumeReward: {
    unit: 'Kostum baru!',
    stage: 'Kostum langka!',
    wear: 'Pakai sekarang',
    worn: 'Dipakai',
  },

  cat: {
    stage: {
      bayi: 'Bayi',
      anak: 'Anak',
      remaja: 'Remaja',
      muda: 'Muda',
      dewasa: 'Dewasa',
    } satisfies Record<CatStage, string>,
    stageLong: {
      bayi: 'Bayi kucing',
      anak: 'Anak kucing',
      remaja: 'Kucing remaja',
      muda: 'Kucing muda',
      dewasa: 'Kucing dewasa',
    } satisfies Record<CatStage, string>,
    mood: {
      idle: 'Kucingmu',
      happy: 'Kucingmu senang',
      sad: 'Kucingmu sedih',
      sleep: 'Kucingmu tidur',
      cheer: 'Kucingmu bersorak',
    } satisfies Record<CatMood, string>,
    age: (months: number) => {
      if (months < 12) return `${months} bulan`
      const years = Math.floor(months / 12)
      const rest = months % 12
      return rest ? `${years} tahun ${rest} bulan` : `${years} tahun`
    },
    toNextStage: (xp: string, stage: string) => `${xp} XP lagi jadi ${stage.toLowerCase()}`,
    maxStage: 'Sudah dewasa. Umurnya terus bertambah.',
    level: (level: number) => `Lv ${level}`,
    levelLabel: (level: number) => `Level ${level}`,
    toNextLevel: (xp: string, level: number) => `${xp} XP lagi ke Lv ${level}`,
    stageAt: (stage: string, level: number) => `Jadi ${stage.toLowerCase()} di Lv ${level}.`,
  },
} as const

type Widen<T> = T extends string
  ? string
  : T extends (...args: infer A) => infer R
    ? (...args: A) => Widen<R>
    : T extends readonly (infer U)[]
      ? readonly Widen<U>[]
      : T extends object
        ? { readonly [K in keyof T]: Widen<T[K]> }
        : T

/** Bentuk teks antarmuka yang harus diikuti tiap bahasa (en.ts). */
export type Strings = Widen<typeof t>

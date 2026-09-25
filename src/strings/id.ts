import type { CatMood, CatStage } from '@/domain/catGrowth'
import type { LessonKind } from '@/domain/content'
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
    listenSlow: 'Putar lambat',
    minutes: (value: number) => `${value} menit`,
    xp: (value: number) => `${formatNumber(value)} XP`,
  },

  nav: {
    label: 'Navigasi utama',
    reviewBadge: (count: number) => `${count} ulangan menunggu`,
    kanaBadge: 'Belum mulai belajar huruf',
    learn: 'Belajar',
    review: 'Ulangan',
    kana: 'Kana',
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

  welcome: {
    title: 'Belajar bahasa Jepang dari nol, 10 menit sehari.',
    body: 'Huruf, kosakata, dan percakapan dasar dalam bahasa Indonesia. Ditemani kucing kecil yang ikut tumbuh setiap kamu belajar.',
    start: 'Mulai belajar',
    haveAccount: 'Saya sudah punya akun',
    catAlt: 'Atum, Miko, dan Pungkuk menyambutmu',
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
        body: 'Tempat belajar bahasa Jepang dari nol, pakai bahasa Indonesia.',
      },
      {
        title: 'Sedikit, tapi tiap hari',
        body: 'Mulai dari huruf dan kata sehari-hari. Cukup 5 sampai 10 menit sehari.',
      },
      {
        title: 'Ikuti jejaknya',
        body: 'Tiap unit satu jejak paw. Terus jalan sampai kamu siap JLPT N5.',
      },
      {
        title: 'Temanmu ikut tumbuh',
        body: 'Setiap kamu belajar, kucingmu ikut besar. Jangan lupa dielus juga.',
      },
    ],
    adoptTitle: 'Pilih teman belajarmu',
    adoptBody: 'Dia bakal nemenin kamu dari huruf pertama sampai N5.',
    adoptGroup: 'Kucing yang bisa diadopsi',
    adoptNote:
      'Ketiganya sama-sama gampang nangis kalau kamu salah jawab. Tenang, cukup coba lagi.',
    adopt: (name: string) => `Adopsi ${name}`,
    wordMeaning: 'air',
    goal: 'N5',
  },

  onboarding: {
    step: (current: number, total: number) => `Langkah ${current} dari ${total}`,
    reasonTitle: 'Kenapa kamu belajar bahasa Jepang?',
    reasons: {
      budaya: 'Budaya dan hiburan',
      kerja: 'Kerja atau magang di Jepang',
      studi: 'Studi',
      penasaran: 'Penasaran saja',
    },
    reasonDetails: {
      budaya: 'Paket bonus kata anime, manga, dan hewan kesayangan',
      kerja: 'Ungkapan sopan di tempat kerja, target N5 dan JFT Basic',
      studi: 'Kata sekolah dan ujian, target JLPT N5',
      penasaran: 'Ungkapan jalan-jalan, santai tanpa target',
    },
    goalFor: {
      budaya: 'Pilihan yang pas untuk menikmati anime dan budaya Jepang.',
      kerja: 'Untuk kerja atau magang, latihan rutin 20 menit sehari paling membantu.',
      studi: 'Untuk persiapan studi, target serius membuatmu siap N5 lebih cepat.',
      penasaran: 'Santai saja dulu, bisa dinaikkan kapan saja.',
    },
    goalEstimate: (detail: string, months: number) => `${detail} · N5 sekitar ${months} bulan`,
    goalTitle: 'Berapa target belajarmu setiap hari?',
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
    done: 'Paket fokus selesai. Hebat!',
    settingTitle: 'Tujuan belajar',
    settingBody: 'Menentukan paket fokus dan target harian yang disarankan.',
  },

  placement: {
    label: 'Tes penempatan',
    parts: { hiragana: 'Hiragana', katakana: 'Katakana', kosakata: 'Kosakata dasar' },
    dontKnow: 'Saya tidak tahu',
    note: 'Tanpa umpan balik per soal supaya cepat. Hasilnya muncul di akhir.',
    bridgeChip: 'Hurufmu sudah lancar',
    bridgeTitle: 'Sekarang tes kosakata dasar',
    bridgeBody:
      'Empat soal per unit, mulai dari Unit 2. Kalau lulus, soalnya naik ke unit berikutnya. Kalau belum, turun ke unit sebelumnya.',
    unitPart: (code: string) => `Kosakata · Unit ${code}`,
    tierPart: (script: string, tier: string) => `${script} · ${tier}`,
    tiers: {
      dasar: 'huruf dasar',
      lanjut: 'huruf lanjutan',
      dakuten: 'dakuten',
      gabungan: 'huruf gabungan',
    },
    tierScore: (script: string, passed: number, total: number) =>
      `${script}: lulus ${passed} dari ${total} tingkat`,
    kanaTierNote: (script: string, passed: string[], next: string) =>
      `${script}: ${passed.join(', ')} ditandai sudah dipelajari. Lanjutkan dari ${next} di tab Kana.`,
    unitScore: (code: string, title: string, correct: number, total: number) =>
      `Unit ${code} ${title}: ${correct} dari ${total}`,
    skipVocab: 'Lewati, mulai dari Unit 1',
    resultTitle: 'Hasil tesmu',
    resultStart: (code: string, title: string) => `Kamu mulai dari Unit ${code}: ${title}`,
    resultBeginner: 'Kita mulai dari awal ya, pelan-pelan saja.',
    score: (label: string, correct: number, total: number) =>
      `${label}: ${correct} dari ${total} benar`,
    kanaFromStart:
      'Hurufnya belum lancar. Pelajari pelan-pelan di tab Kana ya, romaji membantumu dulu.',
    kanaFluent: (script: string) => `${script} ditandai sudah kamu kuasai di tab Kana.`,
    kanaPartial: (count: number, script: string) =>
      `${count} huruf ${script} yang kamu jawab benar ditandai sudah dipelajari, sisanya pelajari di tab Kana.`,
    skipped: (code: string) =>
      code === '1'
        ? 'Unit 1 ditandai selesai di peta.'
        : `Unit 1 sampai ${code} ditandai selesai di peta.`,
    fromStart: 'Mulai dari awal saja',
    exit: 'Tutup tes',
  },

  lesson: {
    bareChip: 'Tanpa bantuan',
    bareTitle: 'Sekarang tanpa bantuan',
    bareBody:
      'Soal terakhir tanpa romaji, tanpa arti ketuk, dan tanpa suara. Coba ingat sendiri ya.',
    exitTitle: 'Keluar dari pelajaran?',
    exitBody: 'Progres pelajaran ini tidak disimpan.',
    exitStay: 'Lanjut belajar',
    exitLeave: 'Keluar',
    exitLabel: 'Keluar dari pelajaran',
    progressLabel: 'Progres pelajaran',
    reviewTitle: 'Ulangan',
    combo: (count: number) => `${count} benar berturut-turut`,
    cardProgress: (current: number, total: number) => `Kartu ${current} dari ${total}`,
    newKana: 'Huruf baru',
    newPattern: 'Pola baru',
    example: 'Contoh kata',
    showRomaji: 'Lihat romaji',
    notAvailable: 'Konten pelajaran ini sedang disiapkan',
    loadFailed: 'Pelajaran gagal dimuat.',
  },

  questions: {
    L01: 'Pilih bunyi yang tepat',
    L01Word: 'Baca kata ini',
    L02: 'Dengarkan, lalu pilih hurufnya',
    L02Sentence: 'Dengarkan, lalu pilih kalimatnya',
    L02Word: 'Dengarkan, lalu pilih katanya',
    L03: 'Apa artinya?',
    L04: 'Pilih terjemahan yang benar',
    L04Picture: (meaning: string) => `Mana yang artinya “${meaning}”?`,
    L05: 'Pasangkan yang cocok',
    L05Hint: 'Ketuk satu di kiri, lalu pasangannya di kanan.',
    L06: 'Terjemahkan kalimat ini',
    L06Kana: 'Susun hurufnya',
    L07: 'Ketik dalam hiragana',
    L07Kata: 'Ketik dalam katakana',
    L07Listen: 'Dengar, lalu ketik',
    L09: 'Isi bagian yang kosong',
    L08: 'Tulis huruf ini',
    L08Free: 'Tulis dari ingatan',
    traceGuided: 'Mulai dari titik biru, ikuti garis putus-putus sesuai urutan goresan.',
    traceFree: 'Tulis sesuai urutan goresan. Petunjuk muncul kalau kamu kesulitan.',
    traceStroke: (current: number, total: number) => `Goresan ${current} dari ${total}`,
    traceHint: 'Ikuti garis putus-putus dari titik biru.',
    traceDone: 'Rapi sekali!',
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
    newWord: 'Kata baru',
    newPattern: 'Pola baru',
    readAs: 'Dibaca',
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
    praise: ['Betul!', 'Mantap!', 'Keren, lanjut!', 'Tepat sekali!', 'Sugoi!'],
    wrong: 'Belum tepat.',
    correctAnswer: 'Jawaban yang benar:',
    retryMarker: 'Yuk, ulangi yang tadi salah',
    retryBody: 'Yang salah tadi muncul sekali lagi. Setelah itu pelajaranmu selesai.',
    retryCount: (count: number) => `${count} soal diulang`,
    choiceCorrect: 'Jawaban benar',
    choiceWrong: 'Jawaban salah',
    matchDone: 'Semua pasangan cocok!',
    traceDone: 'Urutan goresannya sudah benar.',
    traceRetry: 'Hurufnya jadi, tapi beberapa goresan masih keliru. Nanti dilatih lagi ya.',
  },

  summary: {
    title: 'Pelajaran selesai!',
    reviewTitle: 'Ulangan selesai!',
    testPassed: 'Ulangan unit lulus!',
    testFailed: 'Belum lulus, tinggal sedikit lagi',
    testFailedBody: (score: number) =>
      `Skormu ${score}%. Butuh minimal 80% untuk lulus. Coba lagi ya.`,
    perfectTitle: 'Nilai sempurna!',
    perfectBody: 'Sepertinya mudah saja bagimu',
    xp: 'Total XP',
    accuracy: 'Akurasi',
    accuracyPerfect: 'Luar biasa',
    accuracyGood: 'Bagus',
    time: 'Waktu',
    timeFast: 'Kilat',
    score: 'Skor',
    newItems: (parts: string[]) => `${parts.join(' dan ')} baru masuk ulanganmu`,
    itemCount: (count: number, label: string) => `${count} ${label}`,
    itemLabel: { kana: 'huruf', vocab: 'kata', pattern: 'pola' },
    noNewItems: 'Tidak ada item baru kali ini.',
    leveledUp: (count: number) => `${count} item naik level`,
    goal: (done: number, target: number) =>
      `${Math.min(done, target)} dari ${target} pelajaran hari ini`,
    goalReached: 'Target hari ini tercapai!',
    streakUp: (days: number) => `Streak kamu jadi ${days} hari`,
    sessionProgress: (done: number, total: number) => `Sesi ${done} dari ${total} selesai`,
    catReady: 'Kucingmu siap tumbuh! Ketuk Lanjut.',
    toNextCat: (xp: string, stage: string) => `${xp} XP lagi menuju ${stage.toLowerCase()}`,
    badge: 'Lencana baru',
    retryTest: 'Coba lagi',
    backToMap: 'Kembali ke peta',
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

  catGrew: {
    chip: 'Kucingmu tumbuh!',
    from: (from: string, to: string) => `${from} → ${to}`,
    title: (age: string) => `Sekarang umurnya ${age}`,
    body: {
      bayi: 'Masih kecil dan penasaran dengan semua hal.',
      anak: 'Telinganya makin besar dan kakinya mulai panjang.',
      remaja: 'Badannya ramping dan kakinya panjang. Makin lincah!',
      muda: 'Badannya mulai berisi dan pipinya tembem.',
      dewasa: 'Sudah dewasa dan gagah. Terima kasih sudah belajar setia.',
    } satisfies Record<CatStage, string>,
    toNext: (stage: string) => `Menuju ${stage.toLowerCase()}`,
  },

  loginPrompt: {
    title: 'Simpan progresmu',
    body: 'Buat akun gratis supaya progres, streak, ulangan, dan kucingmu tidak hilang dan bisa dibuka di perangkat lain.',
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
    privacyNote: 'Data akunmu disimpan di perangkat ini dan tidak dikirim ke server.',
    privacyLink: 'Baca Privasi dan data',
    back: 'Kembali',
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
    reviewEmptyBody: 'Cek lagi nanti ya.',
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
    kanaTitle: 'Belajar huruf di tab Kana',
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
    body: 'Mengulang yang sudah dipelajari di waktu yang pas supaya tidak lupa.',
    readyNow: 'Siap diulang sekarang',
    count: (count: number) => `${count} item`,
    estimate: (minutes: number, xp: number) => `Sekitar ${minutes} menit · +${xp} XP`,
    doneTitle: 'Semua beres',
    startLearning: 'Mulai belajar',
    levelShort: (level: number) => `Lv ${level}`,
    levelBar: (level: number, count: number) => `Level ${level}: ${count} item`,
    ready: (count: number) => `${count} item siap diulang`,
    groups: { kana: 'Huruf', vocab: 'Kosakata', pattern: 'Pola kalimat' },
    start: 'Mulai ulangan',
    sessionSize: (count: number) => `Satu sesi berisi ${count} item`,
    empty: 'Semua ulangan beres. Cek lagi nanti ya.',
    next: (count: number, when: string) => `Ulangan berikutnya: ${count} item ${when}`,
    inHours: (hours: number) => (hours <= 1 ? 'dalam 1 jam' : `dalam ${hours} jam`),
    inDays: (days: number) => `dalam ${days} hari`,
    nothingYet: 'Belum ada yang bisa diulang. Selesaikan pelajaran dulu ya.',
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
    wordsTitle: 'Kosakata kamu',
    wordsCount: (count: number) => `${count} dipelajari`,
    filters: { all: 'Semua', vocab: 'Kata', pattern: 'Pola', weak: 'Lemah' },
    filterLabel: 'Saring kosakata',
    wordsEmpty: 'Belum ada yang cocok di sini.',
    showAll: (count: number) => `Lihat semua (${count})`,
    showLess: 'Tampilkan lebih sedikit',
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
      streakBest: (days: number) => `rekor ${days}`,
      xp: 'Total XP',
      lessons: 'Pelajaran',
      mastered: 'Dikuasai',
      words: 'Kata dipelajari',
      accuracy: 'Akurasi jawaban',
    },
    chartTitle: 'XP 7 hari terakhir',
    chartTotal: (xp: number) => `${formatNumber(xp)} XP minggu ini`,
    chartLabel: (day: string, xp: number) => `${day}: ${xp} XP`,
    badgesTitle: 'Lencana',
    badgesCount: (got: number, total: number) => `${got} dari ${total}`,
    badgeLocked: 'belum didapat',
    guestNote: 'Progres belum tersimpan',
    catLineup: 'Tahap pertumbuhan kucing',
    goalChip: (name: string) => `Target ${name.toLowerCase()}`,
    journeyTitle: 'Perjalanan ke N5',
    journeyStage: (id: number, count: number) => `Tahap ${id} dari ${count}`,
    journeyUnits: (done: number, total: number) => `${done} dari ${total} unit`,
    journeyWords: (count: number) => `${count} kata`,
    journeyKana: (count: number, total: number) => `${count} dari ${total} huruf`,
    journeyFinish: (goal: string, month: string) =>
      `Dengan target ${goal.toLowerCase()}, kamu sampai N5 sekitar ${month}.`,
    journeyDone: 'Semua unit selesai. Saatnya simulasi N5!',
    journeyChange: 'Ubah target',
    calendarTitle: 'Kalender belajar',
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
      pungkuk: [
        { jp: 'え？', romaji: 'e', id: 'Hah?' },
        { jp: 'ぼーっ', romaji: 'bō', id: 'Lagi bengong' },
        { jp: 'なに？', romaji: 'nani', id: 'Apa?' },
        { jp: 'あっ、そうだ！', romaji: 'a, sō da', id: 'Oh iya!' },
      ],
    } satisfies Record<MascotId, BubbleLine[]>,
    love: { jp: 'だいすき！', romaji: 'daisuki', id: 'Sayang kamu!' } as BubbleLine,
    petHint: { jp: 'なでて！', romaji: 'nadete', id: 'Elus aku, dong!' } as BubbleLine,
  },

  badges: {
    'langkah-pertama': { name: 'Langkah Pertama', requirement: 'Selesaikan pelajaran pertama' },
    'unit-pertama': { name: 'Unit Pertama', requirement: 'Lulus ulangan unit pertama' },
    'anak-kucing': { name: 'Anak Kucing', requirement: 'Kumpulkan 1.000 XP' },
    'streak-7': { name: 'Seminggu Penuh', requirement: 'Streak 7 hari' },
    'penakluk-kana': { name: 'Penakluk Kana', requirement: 'Pelajari semua hiragana dan katakana' },
    'siap-ke-jepang': { name: 'Siap ke Jepang', requirement: 'Lulus Ujian Tahap 1' },
  } satisfies Record<BadgeId, { name: string; requirement: string }>,

  kana: {
    title: 'Kana',
    body: 'Ketuk huruf untuk mendengar dan melihat contoh kata.',
    tabs: { hira: 'Hiragana', kata: 'Katakana' },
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
    practiceEmpty: 'Latihan terbuka setelah kamu mempelajari huruf',
    learnLabel: (script: string) => `Pelajari ${script.toLowerCase()}`,
    practiceLabel: (script: string) => `Latihan ${script.toLowerCase()}`,
    learnDone: 'Huruf baru dipelajari!',
    practiceDone: 'Latihan selesai!',
    practiceCount: (count: number) => `${count} soal latihan`,
  },

  settings: {
    title: 'Pengaturan',
    back: 'Kembali ke profil',
    goal: 'Target harian',
    goalNames: { 1: 'Santai', 2: 'Normal', 4: 'Serius' },
    learning: 'Belajar',
    romaji: 'Bantuan romaji',
    romajiBody: 'Otomatis: romaji hilang untuk huruf yang sudah kamu kuasai di tab Kana.',
    romajiModes: { auto: 'Otomatis', always: 'Selalu', never: 'Sembunyikan' },
    appearance: 'Tampilan',
    theme: 'Mode gelap',
    themeBody: 'Ikuti HP: berganti sendiri sesuai mode gelap di perangkatmu.',
    themeModes: { system: 'Ikuti HP', light: 'Terang', dark: 'Gelap' },
    autoAudio: 'Putar audio otomatis',
    sfx: 'Efek suara',
    haptics: 'Getaran',
    hapticsBody:
      'Getar singkat saat jawaban benar atau salah, selesai belajar, dan saat mengelus kucing.',
    hapticsUnsupported:
      'Browser ini belum mengizinkan getaran (misalnya Safari di iPhone). Di HP Android getaran berfungsi.',
    furigana: 'Furigana',
    furiganaLocked: 'Tersedia setelah Tahap 2',
    account: 'Akun',
    accountGuest: 'Tamu, belum terhubung',
    accountLinked: (provider: string, name: string) => `Terhubung dengan ${provider} · ${name}`,
    linkAccount: 'Buat akun',
    signOut: 'Keluar',
    signOutTitle: 'Keluar dari akun?',
    signOutBody: 'Keluar akan menghapus semua progres dan pengaturan di perangkat ini.',
    accountActive: 'Aktif',
    demo: 'Mode demo',
    catLab: 'Lihat gerak kucing',
    demoBody: 'Ganti status pengguna seketika untuk mencoba alur yang berbeda.',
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
      aktif: { name: 'Pelajar aktif', detail: 'Unit 3, streak 6 hari, 1.240 XP, 12 ulangan' },
      ulanganKosong: {
        name: 'Ulangan kosong',
        detail: 'Seperti pelajar aktif, antrean ulangan kosong',
      },
      hampirTumbuh: {
        name: 'Kucing hampir tumbuh',
        detail: '992 XP, selesaikan satu sesi untuk melihat kucing tumbuh',
      },
      siapUjian: {
        name: 'Siap ujian tahap',
        detail: 'Unit 1 sampai 5 lulus, Ujian Tahap 1 terbuka',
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
    updated: 'Diperbarui 25 September 2026',
    copyright: '© 2026 atum',
    seeAlso: 'Lihat juga',

    title: 'Tentang atum',
    whatTitle: 'Apa itu atum',
    whatBody: [
      'atum adalah aplikasi web untuk belajar bahasa Jepang dari nol, dirancang khusus untuk penutur bahasa Indonesia.',
      'Materinya disusun bertahap, mulai dari huruf hiragana dan katakana, kosakata sehari-hari, sampai pola kalimat dasar menuju level JLPT N5.',
    ],
    howTitle: 'Cara belajarnya',
    how: [
      {
        title: 'Sesi singkat',
        body: 'Tiap sesi berisi 2 sampai 3 hal baru dan sekitar 10 soal. Cukup 5 sampai 10 menit.',
      },
      {
        title: 'Ulangan tepat waktu',
        body: 'Kata yang mulai terlupa muncul lagi di waktu yang pas, jadi hafalanmu lebih awet.',
      },
      {
        title: 'Huruf punya jalurnya sendiri',
        body: 'Hiragana dan katakana dipelajari di tab Kana, lengkap dengan latihan menulis.',
      },
      {
        title: 'Teman yang ikut tumbuh',
        body: 'Kucing pilihanmu ikut besar setiap kali kamu belajar.',
      },
    ],
    freeTitle: 'Gratis sepenuhnya',
    freeBody:
      'Semua materi di atum bisa kamu pakai secara gratis. Tidak ada langganan dan tidak ada biaya tersembunyi.',
    releaseTitle: 'Isi versi ini',
    release: [
      'Tahap 1 sudah lengkap: 5 unit, ulangan tiap unit, dan ujian tahap.',
      'Semua huruf hiragana dan katakana sudah bisa dipelajari.',
    ],
    releaseNext: 'Tahap 2 sampai 8 akan menyusul secara bertahap.',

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
        title: 'Maskot dan ilustrasi',
        use: 'Atum, Miko, Pungkuk, logo, dan ikon aplikasi.',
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
    voiceDevice: {
      title: 'Suara',
      use: 'Cara baca kata dan kalimat bahasa Jepang.',
      by: 'Mesin suara (text to speech) bawaan perangkat atau browser',
      license: 'Tidak disertakan di atum, diputar langsung oleh perangkat.',
    },
    voicePack: (credit: string) => ({
      title: 'Suara',
      use: 'Rekaman cara baca kata dan kalimat bahasa Jepang.',
      by: credit,
      license:
        'Dibuat dengan VOICEVOX dan dipakai sesuai syarat pemakaian karakter suaranya. Teks yang belum punya rekaman dibacakan mesin suara bawaan perangkat.',
      links: ['voicevox'] as const,
    }),
    trademarkTitle: 'Tentang JLPT dan JFT Basic',
    trademarkBody:
      'JLPT diselenggarakan oleh Japan Foundation dan Japan Educational Exchanges and Services, sedangkan JFT Basic diselenggarakan oleh Japan Foundation. atum tidak berafiliasi dengan penyelenggara kedua ujian tersebut.',
    links: {
      kanjivg: 'Situs KanjiVG',
      ccBySa: 'Lisensi CC BY-SA 3.0',
      ofl: 'Lisensi SIL OFL 1.1',
      voicevox: 'Situs VOICEVOX',
    },

    privacyTitle: 'Privasi dan data',
    privacySummary: 'Singkatnya, semua datamu tetap tersimpan di perangkat ini.',
    privacyFacts: ['Tanpa server', 'Tanpa iklan', 'Tanpa pelacak'],
    privacy: [
      {
        title: 'Data yang disimpan',
        body: 'Nama dan email kalau kamu membuat akun, jawaban saat pertama kali memulai (tujuan belajar, target harian, dan kemampuan huruf), kucing yang kamu adopsi, progres belajar (pelajaran, XP, streak, dan hasil ulangan), serta pengaturan aplikasi.',
      },
      {
        title: 'Tempat penyimpanan',
        body: 'Semua data tersebut disimpan di penyimpanan browser pada perangkat ini. Versi ini belum memakai server, jadi datamu tidak dikirim ke atum maupun pihak lain. Tombol masuk dengan Google juga belum terhubung ke layanan Google.',
      },
      {
        title: 'Suara',
        body: 'Kalau atum sudah punya rekaman untuk sebuah teks, suaranya diputar langsung dari rekaman itu. Kalau belum, teks bahasa Jepang dibacakan mesin suara di perangkat atau browsermu. Di sebagian browser, mesin suara ini disediakan oleh penyedia browser dan bisa memproses teks tersebut di server mereka.',
      },
      {
        title: 'Iklan dan pelacak',
        body: 'atum tidak memakai iklan, pelacak, atau layanan analitik dari pihak ketiga.',
      },
      {
        title: 'Hak kamu',
        body: 'Kamu bisa melihat progresmu di Profil, mengubah nama, target, dan pengaturan lain di Pengaturan, serta menghapus semua data kapan saja.',
      },
      {
        title: 'Menghapus data',
        body: 'Buka Pengaturan, lalu pilih Keluar. Semua data di perangkat ini akan terhapus. Data juga ikut terhapus kalau kamu membersihkan data situs di pengaturan browser.',
      },
      {
        title: 'Perubahan kebijakan',
        body: 'Kalau nanti atum mulai menyimpan data di server, halaman ini akan diperbarui lebih dulu dan kamu akan dimintai persetujuan sebelum datamu dikirim.',
      },
    ],
    privacyEffective: 'Berlaku sejak 25 September 2026',
  },

  status: {
    loadFailed: 'Ada yang tidak beres. Coba lagi ya.',
  },

  catLab: {
    title: 'Gerak kucing',
    chip: 'Prototipe',
    body: 'Kucing sekarang bergerak per bagian: ekor, telinga, kepala, mata, kumis, dan kaki.',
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
    compare: 'Tiga kucing',
    stage: 'Bentuk',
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
    pungkuk: {
      name: 'Pungkuk',
      trait: 'Plenger',
      body: 'Suka bengong sendiri, terus tiba-tiba ingat kata yang barusan kamu pelajari.',
    },
  } satisfies Record<MascotId, { name: string; trait: string; body: string }>,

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
  },
} as const

export function randomPraise(): string {
  const list = t.feedback.praise
  return list[Math.floor(Math.random() * list.length)] ?? list[0]
}

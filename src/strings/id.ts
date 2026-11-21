import type { CatMood } from '@/domain/mascot'
import type { ComboPage } from '@/domain/combo'
import type { LessonKind } from '@/domain/content'
import type { SetId } from '@/domain/costume'
import type { DayPart } from '@/domain/dates'
import type { CoatId, ColorId, EarId, EyeId, PatternId, TailId } from '@/domain/catLook'
import type { MascotId } from '@/domain/mascot'
import type { BadgeId } from '@/domain/progressModel'
import type { ArrivalPlace } from '@/services/types'

const number = new Intl.NumberFormat('id-ID')
export const formatNumber = (value: number) => number.format(value)
const month = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' })
export const formatMonth = (time: number) => month.format(time)

export interface BubbleLine {
  jp: string
  romaji: string
  id: string
}

interface IntroSlide {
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

  report: {
    open: 'Laporkan soal',
    title: 'Ada yang salah di soal ini?',
    kindLabel: 'Jenis masalah',
    kinds: {
      translation: 'Terjemahan aneh',
      furigana: 'Furigana salah',
      audio: 'Suara bermasalah',
      answer: 'Jawabanku benar tapi ditolak',
      other: 'Lainnya',
    },
    noteLabel: 'Catatan (boleh kosong)',
    notePlaceholder: 'Ceritakan singkat, misalnya bagian mana yang janggal',
    send: 'Kirim laporan',
    thanks: 'Makasih, laporanmu sudah masuk. Soal ini tetap bisa kamu lanjutkan.',
    needsAccount: 'Masuk ke akunmu dulu untuk mengirim laporan.',
    failed: 'Laporan belum terkirim. Coba lagi sebentar.',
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
    letterBadge: 'Ada surat baru',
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
    /** Nama, pertanyaan, dan keterangan tiap bahasa ditulis dalam bahasanya sendiri, sama di semua versi. */
    names: { id: 'Bahasa Indonesia', en: 'English' },
    short: { id: 'ID', en: 'EN' },
    question: {
      id: 'Mau belajar pakai bahasa apa?',
      en: 'Which language do you want to learn in?',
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
        body: 'Satu unit, satu jejak kaki kucing. Pola kalimatnya naik pelan-pelan, dengan kalimat dan latihan khas atum.',
      },
      {
        title: 'Ada yang menemanimu',
        body: 'Setiap kamu belajar, kucingmu ikut senang. Jangan lupa dielus juga.',
      },
    ] as IntroSlide[],
    adopt: (name: string) => `Adopsi ${name}`,
    wordMeaning: 'air',
    goal: 'できた！',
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
      none: { name: 'Belum sama sekali', detail: 'Belajar hiragana dan katakana' },
      hiragana: { name: 'Sudah bisa hiragana', detail: 'Lanjut belajar katakana' },
      both: {
        name: 'Sudah bisa hiragana dan katakana',
        detail: 'Coba tes kana',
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
  },

  kanaGate: {
    title: 'Kana dulu',
    intro: 'Baca dan ketik hiragana dan katakana untuk membuka paw.',
    learn: 'Belajar kana',
    test: 'Tes kana',
    tryAgain: 'Tes ulang bagian ini',
    passed: 'Kana lulus',
    notYet: 'Latih bagian ini lagi',
    basics: 'Mulai dari dasar',
    findLevel: 'Cari levelmu',
    resume: 'Lanjutkan pelajaran',
    back: 'Kembali',
    read: 'Pilih audio yang cocok',
    type: 'Dengar, lalu ketik',
    hear: 'Putar audio',
    playOption: (n: number) => `Putar pilihan ${n}`,
    option: (n: number) => `Pilih ${n}`,
    checkGroup: 'Cek bagian ini',
    doneGroup: 'Lulus',
    progress: (n: number, total: number) => `${n} dari ${total}`,
    questions: (n: number) => `${n} soal baca dan ketik. Siapkan audio.`,
    script: { hira: 'Hiragana', kata: 'Katakana' },
    groups: {
      basic: 'Huruf dasar',
      marks: 'Tanda ゛ dan ゜',
      small: 'Gabungan kecil',
      double: 'Konsonan ganda',
      long: 'Vokal panjang',
      loan: 'Bunyi serapan',
    },
    explanations: {
      'hira-basic': 'Ketuk huruf untuk dengar. Ketik ka untuk か. Partikel は tetap diketik ha.',
      'kata-basic': 'Katakana sering dipakai untuk kata serapan. Ketik bunyinya, misalnya ka → カ.',
      'hira-marks':
        'Dua garis mengubah bunyi, seperti か → が dan は → ば. Lingkaran memberi p: は → ぱ.',
      'kata-marks':
        'Dua garis mengubah bunyi, seperti カ → ガ dan ハ → バ. Lingkaran memberi p: ハ → パ.',
      'hira-small':
        'ゃ・ゅ・ょ kecil melebur dengan huruf sebelumnya: し + ゃ → しゃ. Ketik sha, bukan shiya.',
      'kata-small':
        'ャ・ュ・ョ kecil melebur dengan huruf sebelumnya: シ + ャ → シャ. Ketik sha, bukan shiya.',
      'hira-double':
        'っ kecil menahan konsonan berikutnya. きって punya jeda sebelum te. Ketik kitte.',
      'kata-double':
        'ッ kecil menahan konsonan berikutnya. カップ punya jeda sebelum pu. Ketik kappu.',
      'hira-long':
        'Tahan vokalnya lebih lama: ああ、いい、うう、えい、おう atau おお. Ketik ejaan yang tepat, bukan sekadar bunyinya.',
      'kata-long':
        'Tanda ー memanjangkan vokal sebelumnya. Ketik tanda hubung untuk ー: ko-hi- → コーヒー.',
      'kata-loan':
        'ァ・ィ・ゥ・ェ・ォ kecil mengubah bunyi sebelumnya. Ketik fe untuk フェ, thi untuk ティ, dan we untuk ウェ.',
    },
  },
  placement: {
    label: 'Tes penempatan',
    parts: { hiragana: 'Hiragana', katakana: 'Katakana', kosakata: 'Kosakata dasar' },
    dontKnow: 'Aku belum tahu',
    note: 'Jawaban tidak dinilai satu per satu supaya cepat. Hasilnya muncul di akhir.',
    bridgeChip: 'Hurufmu sudah lancar',
    bridgeTitle: 'Sekarang tes kosakata dasar',
    bridgeBody: 'Mulai dari Tahap 1. Kalau lulus, kamu lompat ke tahap yang lebih tinggi.',
    stagePart: (stage: number) => `Kosakata · Tahap ${stage}`,
    cityStagePart: (city: string, stage: number) => `Kosakata · ${city} Tahap ${stage}`,
    offerChip: (city: string) => `${city} beres!`,
    offerTitle: (city: string) => `Mau coba tes untuk ${city}?`,
    offerBody: (city: string) =>
      `Hampir semua jawabanmu di ${city} benar. Tesnya singkat, dan hasilmu tadi tidak berkurang.`,
    offerYes: (city: string) => `Coba tes ${city}`,
    offerNo: (city: string) => `Mulai dari ${city}`,
    resultStartCity: (city: string, code: string, title: string) =>
      `Kamu mulai di ${city}, Unit ${code}: ${title}`,
    skippedCity: (first: string, city: string, code: string) =>
      code === ''
        ? `Semua unit ${first} ditandai selesai di peta.`
        : code === '1'
          ? `Semua unit ${first} dan ${city} Unit 1 ditandai selesai di peta.`
          : `Semua unit ${first} dan ${city} Unit 1 sampai ${code} ditandai selesai di peta.`,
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
        ? 'Unit 1 ditandai selesai di peta.'
        : `Unit 1 sampai ${code} ditandai selesai di peta.`,
    fromStart: 'Mulai dari awal saja',
    exit: 'Tutup tes',
  },

  skipCelebration: {
    chip: 'Lolos tes awal',
    title: (code: string) => `Langsung ke Unit ${code}!`,
    body: 'Dasar-dasarnya udah kamu kuasai. Ini hadiah khusus buat kamu.',
    rare: 'Aksesori langka',
    rareNote: 'Cuma bisa didapat dari tes awal',
    wear: (name: string) => `Pakai ${name} dan mulai`,
    start: 'Mulai tanpa aksesori',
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
    kobanUnit: 'koban',
    announce: (xp: number, streakUp: boolean, koban = 0) =>
      (streakUp ? `Dapat ${xp} XP dan streak bertambah 1 hari` : `Dapat ${xp} XP`) +
      (koban > 0 ? `, ditambah ${koban} koban` : ''),
  },

  comboPop: {
    /** Seruan Jepang di lencana kombo. */
    word: { 5: 'すごい！', 10: 'さいこう！' } satisfies Record<ComboPage, string>,
  },

  questions: {
    situationAsk: 'Kamu jawab apa?',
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
    kanjiWord: 'Apa arti kata ini?',
    kanjiBuild: 'Susun katanya dari kanji',
    sign: 'Papan ini artinya apa?',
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
    usedIn: 'Dipakai di',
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
    badge: 'Lencana baru',
    retryTest: 'Coba lagi',
    backToMap: 'Kembali ke peta',
    slowNext: 'Yang tadi masih licin? Coba mampir ke tab Ulangan biar makin nempel.',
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
    rule: 'Lulus 80% dan semua unit yang kamu lewati langsung selesai.',
    start: 'Mulai tes',
    later: 'Nanti saja',
    label: (stage: number) => `Tes lompat ke Tahap ${stage}`,
    passedLabel: 'Lolos tes lompat',
    passedTitle: (stage: number) => `Selamat datang di Tahap ${stage}!`,
    failedBody: (score: number) =>
      `Skormu ${score}%, minimal 80% untuk melompat. Belajar dari tahap sekarang dulu, nanti coba lagi.`,
  },

  city: {
    sign: (kanji: string, name: string) => `Papan stasiun ${name} (${kanji})`,
    change: 'Ganti kota',
    pickerTitle: 'Kota',
    number: (n: number, total: number) => `Kota ${n} dari ${total}`,
    numberLevel: (n: number, level: string) => `Kota ${n} · ${level}`,
    canDoTitle: 'Setelah kota ini kamu bisa',
    units: (done: number, total: number) => `${done} dari ${total} unit`,
    here: 'Kamu di sini',
    done: 'Selesai',
    enter: (name: string) => `Masuk ke ${name}`,
    locked: 'Terkunci',
    unlockHow: (from: string) => `Tamatkan semua unit ${from}, atau lulus tes tiket.`,
    ticketTake: 'Ambil tes tiket',
    ticketWait: (hours: number) => `Tes tiket bisa diambil lagi dalam ${hours} jam`,
    replay: 'Putar lagi animasi tiba',
    gateTitle: (from: string, to: string) => `${from} → ${to}`,
    gateLabel: 'Shinkansen',
    gateOpen: (to: string) => `Lanjut ke ${to}`,
    gateOpenBody: (to: string) => `Tiketmu sudah ada. ${to} menunggu.`,
    gateLockedBody: (from: string) =>
      `Tamatkan semua unit ${from}, atau ambil tes tiket kalau kamu merasa sudah siap.`,
    stampsTitle: 'Cap stasiun',
    stampsCount: (done: number, total: number) => `${done} dari ${total} kota`,
    stampDone: (name: string) => `Cap ${name}, sudah dikunjungi`,
    stampEmpty: (name: string) => `Cap ${name}, belum dikunjungi`,
  },
  ticket: {
    title: (to: string) => `Tes tiket ke ${to}`,
    body: (from: string) => `Sekitar 40 soal dari semua tahap ${from}, separuhnya tanpa bantuan.`,
    rule: 'Lulus 85% untuk membuka kota berikutnya. Belum lulus, coba lagi setelah 24 jam.',
    start: 'Mulai tes',
    later: 'Nanti saja',
    label: (to: string) => `Tes tiket ke ${to}`,
    passedLabel: 'Tiket didapat',
    passedTitle: (to: string) => `Tiket ke ${to} sudah di tangan!`,
    board: 'Naik Shinkansen',
    failedBody: (score: number) =>
      `Skormu ${score}%, minimal 85%. Ulangi materi yang masih goyah, lalu coba lagi besok.`,
  },
  cityArrival: {
    title: (name: string) => `Selamat datang di ${name}!`,
    stamp: 'Cap stasiun didapat',
    body: (name: string) => `Kucingmu sudah tiba di ${name}. Pelajaran baru menunggu.`,
    start: 'Mulai belajar',
    skip: 'Lewati',
    waiting: (name: string) => `Kereta tiba di ${name}...`,
    factLabel: 'Tahukah kamu?',
    nextFact: 'Fakta lain',
    facts: {
      hiroshima: [
        'Torii raksasa di Miyajima tidak ditanam ke dasar laut. Ia berdiri dengan beratnya sendiri, dan saat air pasang tampak mengapung.',
        'Okonomiyaki Hiroshima dibuat bertumpuk: adonan tipis, kol, mi, lalu telur. Bahannya tidak diaduk jadi satu.',
        'Kubah Genbaku dan Kuil Itsukushima sama-sama jadi Warisan Dunia UNESCO sejak 1996.',
        'Momiji manju, kue berbentuk daun maple berisi pasta kacang merah, berasal dari Miyajima.',
      ],
      okayama: [
        'Kastil Okayama dijuluki Kastil Gagak karena dindingnya hitam. Di atap tertingginya ada ikan shachi berlapis emas.',
        'Korakuen di Okayama adalah salah satu dari tiga taman paling terkenal di Jepang. Burung bangau dipelihara di sana.',
        'Okayama dijuluki negeri yang cerah karena hari hujannya termasuk yang paling sedikit di Jepang.',
        'Dongeng Momotaro, anak yang lahir dari buah persik, berasal dari Okayama. Kibidango adalah bekalnya.',
      ],
      kobe: [
        'Pelabuhan Kobe adalah salah satu pelabuhan tertua di Jepang. Ia dibuka untuk kapal asing pada 1868.',
        'Dari Gunung Rokko, lampu kota Kobe tampak seperti hamparan permata. Orang menyebutnya pemandangan malam sepuluh juta dolar.',
        'Nankinmachi, Chinatown di Kobe, penuh kios bakpao dan jajanan. Gerbang merahnya jadi tempat foto favorit.',
      ],
    } as Partial<Record<string, string[]>>,
  },

  letters: {
    newLetter: 'Surat baru',
    open: 'Buka surat',
    later: 'Nanti saja',
    from: (name: string) => `Surat dari ${name}`,
    together: 'teman-temanmu',
    sentFrom: (place: string) => `Dikirim dari ${place}`,
    places: {
      fukuoka: 'Fukuoka',
      hiroshima: 'Hiroshima',
      okayama: 'Okayama',
      kobe: 'Kobe',
    } as Record<string, string>,
    sheet: (n: number, total: number) => `Lembar ${n} dari ${total}`,
    sheetDot: (n: number) => `Ke lembar ${n}`,
    next: 'Lanjut',
    listen: 'Dengarkan surat',
    stopListening: 'Berhenti mendengarkan',
    doneReading: 'Selesai membaca',
    save: 'Simpan',
    saved: 'Disimpan',
    listenWord: 'Dengar kata',
    newWord: 'Kata baru',
    origin: (city: string, unit: string) => `${city} · Unit ${unit}`,
    tapHint: 'Ketuk kata untuk lihat artinya.',
    paper: (sender: string) => `Kertas surat dari ${sender}`,
    notFound: 'Surat ini belum bisa dibuka.',
    quizTitle: 'Paham suratnya?',
    quizStep: (n: number, total: number) => `Soal ${n} dari ${total}`,
    rereadLetter: 'Lihat surat lagi',
    backToQuiz: 'Kembali ke soal',
    reply: 'Balas surat',
    replyLabel: 'Ketik balasanmu',
    send: 'Kirim',
    skip: 'Lewati',
    stored: 'Surat disimpan di Profil',
    quizScore: (n: number, total: number) => `${n} dari ${total} benar`,
    wordsSaved: 'Kata disimpan',
    record: 'Rekor baru!',
    readIn: (time: string) => `Kamu baca surat ini dalam ${time}.`,
    faster: (time: string) => `${time} lebih cepat dari sebelumnya!`,
    bestTime: (time: string) => `Waktu terbaikmu ${time}.`,
    duration: (ms: number) => {
      const total = Math.max(1, Math.round(ms / 1000))
      const minutes = Math.floor(total / 60)
      const seconds = total % 60
      if (minutes === 0) return `${seconds} detik`
      return seconds === 0 ? `${minutes} menit` : `${minutes} menit ${seconds} detik`
    },
    toMap: 'Kembali ke peta',
    toProfile: 'Kembali ke Profil',
    profileTitle: 'Surat',
    count: (n: number) => `${n} surat`,
    seeAll: 'Lihat semua surat',
    locked: (n: number) => `Setelah ujian Tahap ${n}`,
    stageLabel: (n: number) => `Tahap ${n}`,
    bestShort: (time: string) => `Terbaik ${time}`,
  },

  story: {
    open: 'Baca cerita unit ini',
    progress: (now: number, total: number) => `Bagian ${now} dari ${total}`,
    panel: (n: number) => `Panel ${n}`,
    you: 'Kamu',
    question: 'Paham ceritanya?',
    showMeaning: 'Lihat artinya',
    hideMeaning: 'Sembunyikan arti',
    doneTitle: 'Cerita selesai!',
    score: (correct: number, total: number) => `${correct} dari ${total} pertanyaan benar.`,
    back: 'Kembali ke peta',
  },
  cafe: {
    practiceTitle: 'Pesan di kafe',
    delayedTitle: 'Cek pesanan di tempat baru',
    practiceGoal: 'Kamu di kafe. Pesan teh dalam bahasa Jepang.',
    delayedGoal: 'Kamu mampir ke kios minuman di stasiun. Pesan air dalam bahasa Jepang.',
    typeOrder: 'Ketik pesananmu',
    inputHelp: 'Bisa pakai kana atau ketik dengan huruf Latin.',
    send: 'Kirim pesanan',
    served: 'Pesananmu sesuai',
    otherDrink: (drink: string, target: string) =>
      `Kamu memesan ${drink}, tapi kali ini kamu ingin ${target}.`,
    exampleTitle: 'Contoh pesanan',
    exampleBody:
      'Aku belum bisa memastikan maksud pesananmu. Coba sebut nama minuman, lalu tambahkan ungkapan untuk meminta.',
    dueLater: 'Cek lagi setelah tujuh hari, di tempat dan dengan pesanan yang berbeda.',
    firstMatched: 'Pesanan kafe sesuai pada percobaan pertama.',
    firstUnconfirmed: 'Pesanan kafe belum terkonfirmasi pada percobaan pertama.',
    delayedMatched: 'Pesanan di tempat baru sesuai pada percobaan pertama.',
    delayedUnconfirmed: 'Pesanan di tempat baru belum terkonfirmasi pada percobaan pertama.',
  },
  chat: {
    homeEntry: (name: string) => `Ngobrol sama ${name}`,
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
    canDo: (goal: string) => `Sekarang kamu bisa ${goal.charAt(0).toLowerCase() + goal.slice(1)}.`,
    willCanDo: (goal: string) =>
      `Selesai unit ini, kamu bisa ${goal.charAt(0).toLowerCase() + goal.slice(1)}.`,
  },

  fingerDone: {
    chip: (code: string) => `Unit ${code} · jari paw selesai`,
    title: (finger: number) => `Jari ke-${finger} selesai!`,
    xp: (xp: number) => `+${xp} XP`,
  },

  koban: {
    /** Jumlah saldo, misalnya "1.240 koban". */
    amount: (koban: number) => `${formatNumber(koban)} koban`,
    /** Koban yang baru didapat, sama banyak dengan XP-nya. */
    gain: (koban: number) => `+${formatNumber(koban)} koban`,
    achievement: (koban: number) => `Pencapaian: +${formatNumber(koban)} koban`,
    /** Ringkasan harian satu baris di layar jari selesai, misalnya "8/15 koban hari ini". */
    today: (n: number, cap: number) => `${n}/${cap} koban hari ini`,
    /** Baris kecil di Toko. */
    dailyRow: (n: number, cap: number) => `Hari ini: ${n} dari ${cap} koban harian`,
    /** Satu kalimat di ringkasan sesi saat jatah harian terpotong. */
    capped:
      'Koban harian sudah penuh. Besok dapat lagi, ulangan unit dan ujian tetap memberi koban.',
    fullHead: 'Koban hari ini sudah penuh',
    full: 'Besok dapat lagi. Ulangan unit dan ujian tetap memberi koban.',
    /** Kartu sekali di Toko untuk pengguna lama. */
    migrateNotice:
      'Koban sekarang didapat dari pelajaran baru, ulangan unit, ujian, dan target harian. Saldomu tetap.',
  },

  romajiNotice: {
    title: 'Kamu sudah bisa kana!',
    body: 'Kalau siap, romaji dimatikan dan kanji tetap dibantu furigana di atasnya. Romaji bisa dinyalakan lagi di Pengaturan.',
    ready: 'Siap!',
    keep: 'Tetap pakai romaji',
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
    subtitle: 'Simpan progres dan kucingmu.',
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
    reset: {
      title: 'Atur ulang kata sandi',
      body: 'Masukkan email akunmu. Kami kirim tautan untuk membuat kata sandi baru.',
      submit: 'Kirim tautan',
      back: 'Kembali ke masuk',
      sentTitle: 'Cek emailmu',
      sentBody: (email: string) =>
        `Kalau ${email} terdaftar, tautan untuk membuat kata sandi baru sudah dikirim ke sana.`,
      newTitle: 'Buat kata sandi baru',
      newBody: 'Kata sandi baru dipakai untuk masuk berikutnya.',
      newLabel: 'Kata sandi baru',
      save: 'Simpan dan masuk',
      expiredAction: 'Minta tautan baru',
    },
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
      linkExpired:
        'Tautannya sudah kedaluwarsa. Minta tautan baru, lalu buka di HP atau laptop ini.',
      samePassword: 'Kata sandi barunya sama dengan yang lama. Pakai yang lain.',
      network: 'Koneksinya lagi putus. Cek internetmu, lalu coba lagi.',
      unknown: 'Ada yang tidak beres. Coba lagi sebentar.',
    },
    sentTitle: 'Cek emailmu',
    sentBody: (email: string) =>
      `Tautan konfirmasi sudah dikirim ke ${email}. Buka tautannya di HP atau laptop ini, lalu kamu langsung masuk.`,
    sentBack: 'Kembali',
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
    guestBody: 'Simpan progres dan kucingmu',
    dailyGoalAria: (done: number, goal: number) =>
      `Target hari ini: ${done} dari ${goal} pelajaran`,
    reviewStart: 'Mulai',
    reviewEmpty: 'Ulangan beres',
    streakLabel: (days: number) => `Streak ${days} hari`,
    xpLabel: (xp: number) => `${formatNumber(xp)} XP`,
    catLabel: (name: string) => name,
    stageBanner: (id: number) => `Tahap ${id}`,
    unitBarKicker: (stage: number, code: string) => `Tahap ${stage} · Unit ${code}`,
    unitBarGuide: (code: string) => `Buka panduan unit ${code}`,
    jumpToCurrent: 'Kembali ke pelajaranmu',
    guide: (code: string) => `Panduan unit ${code}`,
    unitPassed: 'Lulus',
    locked: 'Terkunci',
    pawTopic: (n: number, title: string) => `Paw ${n} · ${title}`,
    padTitle: 'Ulangan unit',
    padPassed: 'Lulus',
    lessonLabel: (index: number, title: string, status: string) =>
      `Pelajaran ${index}, ${title}, ${status}`,
    status: { done: 'selesai', current: 'lanjutkan', locked: 'terkunci' },
    padLabel: (code: string, status: string) => `Ulangan unit ${code}, ${status}`,
    examLabel: (title: string, status: string) => `${title}, ${status}`,
    lessonLocked: 'Selesaikan pelajaran sebelumnya dulu',
    kanaGate: 'Lulus ujian tahap sebelumnya dulu, baru kanji dimulai',
    nodeLocked: 'Selesaikan unit sebelumnya dulu',
    testLocked: 'Selesaikan keempat pelajaran dulu',
    examLocked: 'Selesaikan semua unit di tahap ini dulu',
    kanaTitle: 'Belajar hiragana di tab Huruf',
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
    example: 'Contoh:',
    canDoList: 'Langkah-langkahnya',
    testTitle: 'Ulangan unit',
    testBody: 'Campuran semua soal di unit ini. Lulus minimal 80%.',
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
    body: 'Selesaikan satu kegiatan belajar setiap hari supaya jejakmu tidak putus.',
    week: ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'],
    today: 'Hari ini',
    longest: (days: number) => `Rekor terpanjang ${days} hari`,
    met: 'sudah belajar',
    notMet: 'belum',
  },

  review: {
    title: 'Ulangan',
    readyNow: 'Siap diulang sekarang',
    count: (count: number) => `${count} item`,
    doneTitle: 'Semua beres',
    startLearning: 'Mulai belajar',
    levelShort: (level: number) => `Lv ${level}`,
    levelBar: (level: number, count: number) => `Level ${level}: ${count} item`,
    start: 'Mulai ulangan',
    next: (count: number, when: string) => `Ulangan berikutnya: ${count} item ${when}`,
    inHours: (hours: number) => (hours <= 1 ? 'dalam 1 jam' : `dalam ${hours} jam`),
    inDays: (days: number) => `dalam ${days} hari`,
    nothingYet: 'Belum ada yang bisa diulang. Selesaikan satu pelajaran dulu.',
    levels: 'Tingkat hafalan',
    practiceTitle: 'Latihan pilihan',
    practiceDone: 'Latihan selesai!',
    flash: {
      name: 'Tantangan kilat',
      body: 'Jawab sebanyak mungkin dalam 60 detik. Setiap kombo 5 menambah 2 detik.',
      scopeLabel: 'Soalnya dari',
      scopes: { recent: 'Yang baru dipelajari', all: 'Semua kata' },
      best: (score: number) => `Skor terbaik: ${score}`,
      noBest: 'Belum ada skor terbaik. Ayo pecahkan!',
      start: 'Mulai',
      seconds: (count: number) => `${count} detik`,
      timeLabel: 'Sisa waktu',
      score: 'Skor',
      bonus: (seconds: number) => `+${seconds} detik`,
      doneTitle: 'Waktu habis!',
      recordTitle: 'Rekor baru!',
      result: (score: number) => `${score} jawaban benar`,
      previous: (score: number) => `Rekor sebelumnya ${score}`,
      again: 'Main lagi',
      back: 'Selesai',
    },
    modes: {
      weak: { name: 'Kata lemah', detail: 'Yang paling sering salah' },
      listen: { name: 'Latihan dengar', detail: 'Dengar, lalu pilih katanya' },
      bare: { name: 'Tanpa bantuan', detail: 'Tanpa romaji dan suara' },
      pairs: { name: 'Pasangkan cepat', detail: '3 ronde mencocokkan kata' },
    },
    unitPractice: (code: string) => `Ulang Unit ${code}`,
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
    provider: { google: 'Google', email: 'Email' },
    settings: 'Pengaturan',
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
    journeyTitle: 'Perjalanan belajar',
    journeyStage: (city: string, id: number, count: number) =>
      `${city} · Tahap ${id} dari ${count}`,
    journeyUnits: (done: number, total: number) => `${done} dari ${total} unit`,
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
    'streak-7': { name: 'Seminggu Penuh', requirement: 'Streak 7 hari' },
    'penakluk-kana': { name: 'Penakluk Kana', requirement: 'Pelajari semua hiragana dan katakana' },
    'siap-ke-jepang': { name: 'Siap ke Jepang', requirement: 'Lulus Ujian Tahap 1 Fukuoka' },
    'teman-baru': { name: 'Teman Baru', requirement: 'Lulus Ujian Tahap 2 Fukuoka' },
    'pencicip-kedai': { name: 'Pencicip Kedai', requirement: 'Lulus Ujian Tahap 3 Fukuoka' },
    'pemburu-harga': { name: 'Pemburu Harga', requirement: 'Lulus Ujian Tahap 4 Fukuoka' },
    'penjaga-barang': { name: 'Penjaga Barang', requirement: 'Lulus Ujian Tahap 5 Fukuoka' },
    'penunjuk-jalan': { name: 'Penunjuk Jalan', requirement: 'Lulus Ujian Tahap 6 Fukuoka' },
    'raja-konbini': { name: 'Raja Konbini', requirement: 'Lulus Ujian Tahap 7 Fukuoka' },
    'penjelajah-fukuoka': {
      name: 'Penjelajah Fukuoka',
      requirement: 'Lulus Ujian Tahap 8 Fukuoka',
    },
    'jago-waktu': { name: 'Jago Waktu', requirement: 'Lulus Ujian Tahap 1 Hiroshima' },
    'suka-jalan': { name: 'Hobi Jalan-jalan', requirement: 'Lulus Ujian Tahap 2 Hiroshima' },
    'aktif-harian': { name: 'Aktif Setiap Hari', requirement: 'Lulus Ujian Tahap 3 Hiroshima' },
    'jago-cerita': { name: 'Jago Bercerita', requirement: 'Lulus Ujian Tahap 4 Hiroshima' },
    'jago-hitung': { name: 'Jago Berhitung', requirement: 'Lulus Ujian Tahap 5 Hiroshima' },
    penjelajah: { name: 'Penjelajah Jepang', requirement: 'Lulus Ujian Tahap 6 Hiroshima' },
    'ahli-bentuk-te': { name: 'Ahli Bentuk Te', requirement: 'Lulus Ujian Tahap 7 Hiroshima' },
    pemimpi: { name: 'Pemimpi Besar', requirement: 'Lulus Ujian Tahap 8 Hiroshima' },
    'siap-n5': { name: 'Tamat Hiroshima', requirement: 'Lulus Ujian Tahap 9 Hiroshima' },
    'warga-hiroshima': { name: 'Warga Hiroshima', requirement: 'Lulus Ujian Tahap 1 Hiroshima' },
    'warga-okayama': { name: 'Warga Okayama', requirement: 'Lulus Ujian Tahap 1 Okayama' },
    'santai-okayama': { name: 'Santai ala Okayama', requirement: 'Lulus Ujian Tahap 2 Okayama' },
    perencana: { name: 'Si Perencana', requirement: 'Lulus Ujian Tahap 3 Okayama' },
    'si-tekun': { name: 'Si Tekun', requirement: 'Lulus Ujian Tahap 4 Okayama' },
    'kabar-angin': { name: 'Kabar Angin', requirement: 'Lulus Ujian Tahap 5 Okayama' },
    'tahan-banting': { name: 'Tahan Banting', requirement: 'Lulus Ujian Tahap 6 Okayama' },
    'tuan-rumah': { name: 'Tuan Rumah', requirement: 'Lulus Ujian Tahap 7 Okayama' },
    'tamat-okayama': { name: 'Tamat Okayama', requirement: 'Lulus Ujian Tahap 8 Okayama' },
    'warga-kobe': { name: 'Warga Kobe', requirement: 'Lulus Ujian Tahap 1 Kobe' },
    'tetangga-baik': { name: 'Tetangga Baik', requirement: 'Lulus Ujian Tahap 2 Kobe' },
    'sehat-selalu': { name: 'Sehat Selalu', requirement: 'Lulus Ujian Tahap 3 Kobe' },
    'pendaki-rokko': { name: 'Pendaki Rokko', requirement: 'Lulus Ujian Tahap 4 Kobe' },
    'warta-lingkungan': { name: 'Warta Lingkungan', requirement: 'Lulus Ujian Tahap 5 Kobe' },
    'warga-siaga': { name: 'Warga Siaga', requirement: 'Lulus Ujian Tahap 6 Kobe' },
    'akrab-kobe': { name: 'Akrab ala Kobe', requirement: 'Lulus Ujian Tahap 7 Kobe' },
    'tamat-kobe': { name: 'Tamat Kobe', requirement: 'Lulus Ujian Tahap 8 Kobe' },
  } satisfies Record<BadgeId, { name: string; requirement: string }>,

  words: {
    heading: 'Koleksi kata',
    subtitle: 'Kata benda bergambar dari tiap unit. Progresnya terpisah dari pelajaran di peta.',
    count: (count: number, total: number) => `${count} dari ${total} kata dipelajari`,
    learn: 'Pelajari kata',
    practice: 'Latihan',
    section: (code: string, title: string) => `Unit ${code} · ${title}`,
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
    inTown: 'Ada di kota',
    title: 'Huruf',
    body: 'Ketuk huruf untuk mendengar dan melihat contoh kata.',
    tabs: { hira: 'Hiragana', kata: 'Katakana', kanji: 'Kanji' },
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
    heading: (script: string) => `Ayo belajar ${script.toLowerCase()}!`,
    subtitle: 'Kenali bentuk dan bunyi hurufnya lewat latihan singkat.',
    learnedCount: (count: number, total: number) => `${count} dari ${total} huruf dipelajari`,
    learn: 'Pelajari huruf',
    practiceTitle: 'Latihan',
    learnLabel: (script: string) => `Pelajari ${script.toLowerCase()}`,
    practiceLabel: (script: string) => `Latihan ${script.toLowerCase()}`,
    learnDone: 'Huruf baru dipelajari!',
    practiceDone: 'Latihan selesai!',
    practiceCount: (count: number) => `${count} soal latihan`,
    learnKanjiDone: 'Kanji baru dipelajari!',
    kanjiTitle: 'Kanji',
    stamped: (count: number, total: number) => `${count} / ${total} tercap`,
    shelves: {
      angka: 'Angka dan harga',
      waktu: 'Waktu dan hari',
      orang: 'Orang dan sekolah',
      benda: 'Benda dan bahasa',
      sifat: 'Ukuran dan sifat',
      arah: 'Arah',
      kota: 'Tanda di kota',
      kegiatan: 'Kegiatan sehari-hari',
      alam: 'Alam dan hewan',
      jalan: 'Jalan-jalan',
      lainnya: 'Lainnya',
    },
    learnNextKanji: (count: number) => `Pelajari ${count} kanji`,
  },

  settings: {
    title: 'Pengaturan',
    back: 'Kembali ke profil',
    goal: 'Target harian',
    goalNames: { 1: 'Santai', 2: 'Normal', 4: 'Serius' },
    learning: 'Belajar',
    romaji: 'Bantuan romaji',
    appearance: 'Tampilan',
    theme: 'Mode gelap',
    themeModes: { system: 'Ikuti HP', light: 'Terang', dark: 'Gelap' },
    autoAudio: 'Putar audio otomatis',
    voice: 'Jenis suara',
    voiceNoDevice: 'Rekaman suara atum, sama di semua perangkat.',
    voiceModes: { recorded: 'Rekaman', device: 'Perangkat' },
    sfx: 'Efek suara',
    music: 'Musik latar',
    haptics: 'Getaran',
    hapticsUnsupported:
      'Browser ini belum mendukung getaran, misalnya Safari di iPhone. Di HP Android getarannya jalan.',
    furigana: 'Furigana',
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
    adminLetters: 'Surat',
    retention: {
      title: 'Retensi',
      load: 'Lihat angka retensi',
      unavailable:
        'Angkanya belum tersedia. Fungsi di server belum dipasang atau akun ini bukan admin.',
      caption: (accounts: number) => `${accounts} akun`,
      day: 'Hari',
      returned: 'Kembali',
      rate: 'Persen',
      d1: 'Hari ke-1',
      d7: 'Hari ke-7',
      d30: 'Hari ke-30',
      active: (dau: number, wau: number, mau: number) =>
        `Aktif: ${dau} hari ini, ${wau} dalam 7 hari, ${mau} dalam 30 hari.`,
      stopped: (count: number) =>
        `${count} akun tidak aktif lebih dari 7 hari. Pelajaran terakhir mereka:`,
      note: 'Hari aktif diambil dari riwayat 30 hari di profil, jadi pengguna yang sangat rajin bisa kehilangan hari-hari awalnya.',
    },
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
      aktif: {
        name: 'Pelajar aktif',
        detail: 'Unit 1 Hiroshima, streak 6 hari, 300 XP, 12 ulangan',
      },
      ulanganKosong: {
        name: 'Ulangan kosong',
        detail: 'Seperti pelajar aktif, antrean ulangan kosong',
      },
      siapUjian: {
        name: 'Siap ujian tahap',
        detail: 'Unit 1 dan 2 lulus, Ujian Tahap 1 terbuka',
      },
      mulaiKanji: {
        name: 'Mulai kanji',
        detail: 'Fukuoka selesai, siap Hiroshima Unit 1 dengan kanji pertama',
      },
      mulaiTahap3: {
        name: 'Mulai Tahap 3',
        detail: 'Hiroshima Tahap 1 dan 2 selesai, siap memberi dan menerima di Unit 5',
      },
      mulaiTahap8: {
        name: 'Mulai Tahap 8',
        detail: 'Hiroshima Tahap 1 sampai 7 selesai, tinggal dua tahap lagi',
      },
      siapTiket: {
        name: 'Siap tes tiket',
        detail: 'Tahap 1 sampai 4 Fukuoka selesai, coba tes tiket ke Hiroshima',
      },
      mulaiHiroshima: {
        name: 'Mulai Hiroshima',
        detail: 'Semua unit Fukuoka selesai, kucingmu baru tiba di Hiroshima',
      },
      mulaiKobe: {
        name: 'Mulai Kobe',
        detail: 'Semua unit sampai Okayama selesai, kucingmu baru tiba di Kobe',
      },
      siapSurat: {
        name: 'Siap surat',
        detail: 'Ujian Hiroshima Tahap 3 baru lulus, surat pertamamu belum dibuka',
      },
      ujiStatus: { name: 'Uji status', detail: 'Beranda memuat lalu gagal' },
    },
    reset: 'Reset semua data',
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
        body: 'Hiragana dan katakana, lengkap dengan latihan menulis, serta kanji, dipelajari di tab Huruf.',
      },
      {
        title: 'Teman belajar yang bisa didandani',
        body: 'Kucing buatanmu menemani tiap sesi. Dandani dengan set dari Toko.',
      },
    ],
    curriculumTitle: 'Urutan materi',
    curriculumBody: [
      'Materi atum disusun sebagai tangga tata bahasa yang rapi: tiap unit mengenalkan beberapa pola kalimat baru dan kosakata yang dipakai orang sehari-hari. Ada 16 unit dalam 8 tahap, dan tiap tahap ditutup dengan ujian.',
      'Kalimat contoh, kosakata, penjelasan pola, dan soal latihannya ditulis sendiri oleh tim atum, lalu dipadukan dengan cara belajar atum: sesi singkat, ulangan tepat waktu, dan latihan tanpa bantuan di akhir sesi.',
    ],
    freeTitle: 'Gratis sepenuhnya',
    freeBody:
      'Semua materi di atum bisa kamu pakai secara gratis. Tidak ada langganan dan tidak ada biaya tersembunyi.',
    releaseTitle: 'Isi versi ini',
    release: [
      'Tahap 1 sampai 8 sudah lengkap: 16 unit, ulangan tiap unit, dan ujian tiap tahap.',
      'Semua huruf hiragana dan katakana sudah bisa dipelajari, begitu pula 100 kanji dasar beserta kata-kata yang memakainya.',
    ],
    releaseNext: 'Materi lanjutan akan menyusul sebagai kota baru di peta.',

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
      use: 'Rekaman cara baca semua kata dan kalimat bahasa Jepang, termasuk suara tiap kucing di obrolan dan cerita bergambar.',
      by: 'Suara neural Azure AI Speech dari Microsoft (Nanami, Aoi, Mayu, Shiori, Masaru, dan Naoki)',
      license: 'Dipakai sesuai ketentuan layanan Microsoft Azure.',
      changes:
        'Rekaman dibuat dari teks atum dengan layanan ini, lalu ujungnya dirapikan dan kerasnya disamakan.',
      links: ['azureSpeech', 'azureTerms'] as const,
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
      azureSpeech: 'Halaman Azure AI Speech',
      azureTerms: 'Ketentuan produk Microsoft',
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

  arrival: {
    title: 'Kamu sudah tiba!',
    waiting: 'Kereta tiba di Fukuoka...',
    walking: 'Jalan-jalan dulu di Fukuoka. Ketuk kucing yang kamu temui.',
    found: (found: number, total: number) => `Kucing tuan rumah ketemu: ${found} dari ${total}`,
    allFound: 'Semua kucing tuan rumah sudah ketemu. Siap belajar?',
    start: 'Mulai belajar',
    walkOn: 'Lanjut jalan',
    skip: 'Lewati',
    soundOn: 'Nyalakan suara',
    soundOff: 'Matikan suara',
    factLabel: 'Tahukah kamu?',
    facts: {
      peron:
        'Stasiun Hakata adalah ujung Sanyō Shinkansen. Dari sini ada kereta langsung ke Tokyo, sekitar 5 jam.',
      plaza:
        'Dulu Hakata kota pedagang dan Fukuoka kota kastel. Tahun 1889 keduanya digabung, tapi nama stasiunnya tetap Hakata.',
      yatai:
        'Fukuoka punya sekitar 100 yatai, terbanyak di Jepang. Warung tenda ini dipasang tiap sore dan dibongkar lagi sebelum pagi.',
      momochi:
        'Fukuoka Tower tingginya 234 meter dan berselimut 8.000 cermin. Ini menara tepi laut tertinggi di Jepang.',
    } satisfies Record<ArrivalPlace, string>,
    host: {
      atum: 'Selamat datang di Fukuoka! Aku Atum, tuan rumahmu.',
      miko: 'Hoam... capek, ya? Duduk dulu sini, jangan buru-buru.',
      ace: 'Ramen Hakata paling juara! Kuahnya, slurp!',
      mochi: 'Anginnya adem. Nanti gendong aku, ya? Capek jalan.',
    } satisfies Record<MascotId, string>,
  },
  look: {
    preview: 'Kucingmu',
    nameLabel: 'Nama kucingmu',
    title: 'Buat kucingmu',
    nameFirst: 'Kasih nama dulu',
    edit: 'Ubah penampilan',
    save: 'Simpan',
    parts: 'Bagian yang diatur',
    tab: { trait: 'Sifat', pattern: 'Corak', color: 'Warna', eyes: 'Mata', shape: 'Bentuk' },
    namePlaceholder: 'Misalnya Tama',
    names: [
      'Tama',
      'Kuro',
      'Shiro',
      'Mike',
      'Sora',
      'Momo',
      'Hana',
      'Kiki',
      'Mimi',
      'Koko',
      'Nori',
      'Leo',
    ],
    trait: 'Sifat kucingmu',
    traitBody: {
      atum: 'Semangat, suka mengangguk',
      miko: 'Santai, sering ngantuk',
      ace: 'Nggak bisa diam, suka loncat',
      mochi: 'Suka nempel dan minta dielus',
    } satisfies Record<MascotId, string>,
    pattern: 'Corak bulu',
    color: 'Warna bulu',
    eyes: 'Warna mata',
    original: (name: string) => `Seperti ${name}`,
    originalColor: (name: string) =>
      `Ini warna asli ${name}. Pilih corak lain di tab Corak untuk mengganti warnanya.`,
    patternName: {
      polos: 'Polos',
      tabby: 'Loreng',
      bicolor: 'Dua warna',
      tuxedo: 'Tuksedo',
      calico: 'Belang tiga',
      siam: 'Siam',
    } satisfies Record<Exclude<PatternId, 'asli'>, string>,
    colorName: {
      putih: 'Putih',
      krem: 'Krem',
      oranye: 'Oranye',
      cokelat: 'Cokelat',
      abu: 'Abu',
      hitam: 'Hitam',
    } satisfies Record<ColorId, string>,
    pairName: {
      calico: { oranye: 'Putih, oranye, hitam' },
      siam: { cokelat: 'Cokelat tua', abu: 'Abu kebiruan' },
    } as Partial<Record<PatternId, Partial<Record<ColorId, string>>>>,
    eyeName: {
      asli: 'Bawaan',
      kuning: 'Kuning',
      hijau: 'Hijau',
      biru: 'Biru',
    } satisfies Record<EyeId, string>,
    coat: 'Bulu',
    coatName: { pendek: 'Pendek', panjang: 'Panjang' } satisfies Record<CoatId, string>,
    ears: 'Telinga',
    earName: { tegak: 'Tegak', lipat: 'Lipat' } satisfies Record<EarId, string>,
    tail: 'Ekor',
    tailName: { panjang: 'Panjang', pendek: 'Pendek' } satisfies Record<TailId, string>,
  },
  hosts: {
    tap: (name: string) => `${name}, ketuk untuk sapaan lain`,
    lines: {
      atum: [
        'Tiket sudah siap. Naik ke pelajaran berikutnya?',
        'Kereta berangkat tiap kamu buka pelajaran. Jangan ketinggalan!',
        'Sedikit tiap hari, nanti sampai juga ke stasiun berikutnya.',
      ],
      miko: [
        'Hoam... dua huruf dulu, habis itu istirahat.',
        'Pelan-pelan. Tiap goresan ada urutannya.',
        'Huruf yang mirip itu jebakan. Lihat baik-baik.',
      ],
      ace: [
        'Ayo latihan! Aku siap heboh kalau kamu benar.',
        'Kalau salah, aku ikut nangis... tapi coba lagi!',
        'Ulang sebentar tiap hari, kata-katanya bakal nempel.',
      ],
      mochi: [
        'Selamat datang di kedai kata bergambar!',
        'Elus aku dulu, baru belajar kata.',
        'Tiap kata punya gambar. Lihat gambarnya, ingat katanya.',
      ],
    } satisfies Record<MascotId, string[]>,
    streak: (days: number) => `Sudah ${days} hari berturut\u2011turut. Lanjutkan!`,
    kana: (count: number) => `${count} huruf hiragana dan katakana sudah kamu kenal. Teliti terus.`,
    due: (count: number) => `${count} kata nunggu diulang. Gas!`,
    reviewGreeting: 'Ulang sebentar, aku temani.',
    nothingDue: 'Belum ada yang perlu diulang. Coba latihan pilihan?',
    words: (count: number) => `${count} kata sudah kamu kumpulkan.`,
  },
  invite: {
    mistakes: (count: number) =>
      count === 1
        ? 'Tadi ada 1 jawaban yang keliru. Mau benerin sekarang?'
        : `Tadi ada ${count} jawaban yang keliru. Mau benerin sekarang?`,
    kanji: 'Ada kanji baru di unit ini. Mau coba goresannya?',
    words: (count: number) => `Lagi santai? Yuk lihat ${count} kata bergambar.`,
    go: 'Ayo',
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
      walk: 'Berjalan',
      wave: 'Melambai',
    } satisfies Record<CatMood, string>,
    compare: 'Empat kucing',
    costume: 'Aksesori',
    noCostume: 'Tanpa aksesori',
    patterns: 'Semua corak dan warna',
    combo: 'Pop kombo',
    comboBody: 'Putar pop kombo dengan kucingmu, aksesori, dan bentuk yang dipilih di atas.',
    comboPlay: (count: number) => `Putar kombo x${count}`,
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

  sets: {
    kerja: {
      name: 'Kerja Mungil',
      line: 'Jas kebesaran dan dasi bulat. Rapat pertama: tidur siang.',
    },
    kondektur: {
      name: 'Kondektur Shinkansen',
      line: 'Topi putih, kancing emas, tiket di saku. Semua penumpang aman.',
    },
    ramen: { name: 'Koki Ramen', line: 'Topi koki dan celemek naruto. Kuahnya dijaga ketat.' },
    sekolah: {
      name: 'Seragam Sekolah',
      line: 'Baret, kerah lebar, dan pita besar. Siap masuk kelas.',
    },
    piyama: {
      name: 'Piyama Bintang',
      line: 'Bintang dan bulan di kain empuk. Waktunya mimpi indah.',
    },
    pelaut: { name: 'Pelaut', line: 'Kerah bergaris dan pita koral. Siap berlayar.' },
    kimono: { name: 'Kimono', line: 'Sakura di kain, obi bersimpul. Anggun tapi tetap empuk.' },
    ninja: { name: 'Ninja', line: 'Tudung bulat dan syal berkibar. Diam-diam menggemaskan.' },
    yukata: {
      name: 'Yukata Festival',
      line: 'Topi jerami berbunga dan happi mizutama. Festival dimulai.',
    },
    dingin: {
      name: 'Musim Dingin',
      line: 'Topi rajut dan mantel menggembung. Hangat sampai ujung ekor.',
    },
    parfait: { name: 'Parfait', line: 'Baret stroberi dan renda kue. Manisnya berlapis-lapis.' },
    penyihir: {
      name: 'Penyihir Mungil',
      line: 'Topi terkulai dan jubah berbintang. Mantranya masih belajar.',
    },
    peri: { name: 'Peri', line: 'Mahkota bunga dan sayap bulat. Terbang pelan, mendarat empuk.' },
    kerajaan: {
      name: 'Kerajaan',
      line: 'Mahkota bulat dan jubah berbulu. Kucing paling dihormati.',
    },
    bulan: {
      name: 'Bulan dan Bintang',
      line: 'Topi bulan sabit dan jubah bertabur bintang. Jaga malam dimulai.',
    },
    samurai: {
      name: 'Samurai',
      line: 'Kabuto bersabit dan kimono kotak. Hadiah buat yang lolos tes awal melewati Tahap 1.',
    },
  } satisfies Record<SetId, { name: string; line: string }>,

  wardrobe: {
    title: 'Lemari',
    back: 'Kembali ke Profil',
    empty: 'Kamu belum punya set kostum.',
    worn: (name: string) => `Dipakai: ${name}`,
    none: 'Tanpa kostum',
    nothing: 'Tanpa kostum',
    takeOff: 'Lepas kostum',
    placement: 'Lolos tes awal',
    wear: (name: string) => `Pakai ${name}`,
    wearing: (name: string) => `${name}, sedang dipakai`,
    entry: 'Lemari kostum',
    tabs: 'Lemari atau Toko',
    mine: 'Punyaku',
    shop: 'Toko',
    balance: (koban: number) => `Saldo ${formatNumber(koban)} koban`,
    inUse: 'Dipakai',
    owned: 'Punya',
    isNew: 'Baru',
    preview: (name: string) => `Coba ${name}`,
    previewing: (name: string) => `${name}, sedang dicoba`,
    trying: (name: string) => `Mencoba: ${name}`,
    tier: { biasa: 'Biasa', spesial: 'Spesial', langka: 'Langka', eksklusif: 'Eksklusif' },
    cityLocked: 'Buka di kotanya',
    buyAction: 'Beli',
    wearAction: 'Pakai',
    short: (koban: number) => `Kurang ${formatNumber(koban)} koban`,
    confirmTitle: (name: string) => `Beli ${name}?`,
    confirmPrice: (price: number) => `Harga ${formatNumber(price)} koban`,
    confirmAfter: (koban: number) => `Saldo setelah beli: ${formatNumber(koban)} koban`,
    confirmBuy: 'Beli',
    cancel: 'Batal',
    notice: (koban: number) =>
      `Barang lama ditukar jadi ${formatNumber(koban)} koban. Sekarang kostumnya satu set.`,
    noticeOk: 'Oke',
    failed: 'Pembelian belum berhasil. Coba lagi.',
  },

  shopButton: {
    label: (koban: number) => `Toko, ${formatNumber(koban)} koban`,
    ready: ', ada set baru yang bisa dibeli',
    nav: 'Toko',
  },

  costumeReward: {
    title: 'Set baru!',
    wear: 'Pakai sekarang',
    later: 'Nanti',
    worn: 'Dipakai',
  },

  cat: {
    mood: {
      idle: 'Kucingmu',
      happy: 'Kucingmu senang',
      sad: 'Kucingmu sedih',
      sleep: 'Kucingmu tidur',
      cheer: 'Kucingmu bersorak',
      walk: 'Kucingmu berjalan',
      wave: 'Kucingmu melambai',
    } satisfies Record<CatMood, string>,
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

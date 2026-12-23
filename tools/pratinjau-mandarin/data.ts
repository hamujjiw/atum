import kalimat from './kalimat.json' with { type: 'json' }
import suara from './suara.json' with { type: 'json' }

export type Nada = 1 | 2 | 3 | 4
export const NADA: Record<Nada, { nama: string; ket: string; tanda: string }> = {
  1: {
    nama: 'Datar',
    ket: 'Tinggi dan rata, seperti menahan nada saat bernyanyi.',
    tanda: '\u0304',
  },
  2: { nama: 'Naik', ket: 'Naik seperti bertanya “Hah?”', tanda: '\u0301' },
  3: { nama: 'Rendah', ket: 'Turun ke bawah dulu, lalu sedikit naik.', tanda: '\u030c' },
  4: { nama: 'Turun', ket: 'Jatuh tegas, seperti bilang “Stop!”', tanda: '\u0300' },
}

const klipAda = suara as Record<string, string>
/** Klip dengan suara pertama yang tersedia; klip yang nadanya kurang jelas sudah dibuang saat direkam. */
export const klip = (dasar: string, suara_: string) => {
  for (const s of suara_) if (klipAda[`${dasar}-${s}`]) return `${dasar}-${s}`
  throw new Error(`Klip ${dasar} tidak ada`)
}
export const ucap = (teks: string, s = 'f') => {
  const i = (kalimat as string[]).indexOf(teks)
  if (i < 0) throw new Error(`Kalimat ${teks} belum direkam`)
  return klip(`k${i}`, s)
}

/** Pinyin per huruf. Kata yang bunyinya berubah di kalimat ditulis dengan nada aslinya, kecuali 不 di 不客气. */
export const PINYIN: Record<string, string> = {
  你: 'nǐ',
  好: 'hǎo',
  您: 'nín',
  我: 'wǒ',
  叫: 'jiào',
  再: 'zài',
  见: 'jiàn',
  什: 'shén',
  么: 'me',
  名: 'míng',
  字: 'zi',
  请: 'qǐng',
  问: 'wèn',
  谢: 'xiè',
  不: 'bú',
  客: 'kè',
  气: 'qi',
  丽: 'Lì',
  娜: 'nà',
  王: 'Wáng',
  明: 'Míng',
  他: 'tā',
  她: 'tā',
  妈: 'mā',
}
export const HANZI_DIPELAJARI = '你好我叫您见'

const VOKAL = 'aoeiuü'
/** Pasang tanda nada di vokal yang benar: a, o, e lebih dulu; untuk iu dan ui di vokal terakhir. */
export const denganNada = (suku: string, n: Nada) => {
  const i = /[aoe]/.test(suku)
    ? suku.search(/[aoe]/)
    : [...suku].reduce((akhir, h, k) => (VOKAL.includes(h) ? k : akhir), 0)
  return (suku.slice(0, i + 1) + NADA[n].tanda + suku.slice(i + 1)).normalize('NFC')
}

export type Opsi = { teks?: string; zh?: string; py?: string }
export type Langkah =
  | { k: 'nadaBaru'; n: Nada }
  | {
      k: 'kartu'
      judul: string
      isi: string
      contoh: { py: string; zh?: string; arti?: string; klip: string }[]
    }
  | { k: 'mirip'; judul: string; isi: string; pasang: [Bunyi, Bunyi][] }
  | { k: 'pilihNada'; suku: string; n: Nada; s: string }
  | { k: 'pilihBunyi'; benar: Bunyi; lain: Bunyi; s: string }
  | { k: 'kata'; zh: string; arti: string; bagian?: string; klip: string }
  | { k: 'hanzi'; h: string }
  | { k: 'tulis'; h: string; pandu: boolean }
  | {
      k: 'pilih'
      minta: string
      zh?: string
      teks?: string
      klip?: string
      opsi: Opsi[]
      pinyin?: boolean
      jelas: string
    }
  | { k: 'susun'; arti: string; ubin: string[]; jawab: string[]; klip: string }
  | {
      k: 'pola'
      rumus: string
      arti: string
      isi: string
      contoh: { zh: string; arti: string; klip: string }[]
    }

export type Bunyi = { py: string; kunci: string }
const b = (suku: string, n: Nada): Bunyi => ({
  py: denganNada(suku.replace('v', 'ü'), n),
  kunci: `${suku}${n}`,
})

export interface Sesi {
  id: string
  judul: string
  /** Gambar kecil di ubinnya: nada atau huruf. */
  ikon: { nada?: Nada[]; zh?: string; py?: string }
  jenis: 'Nada' | 'Hanzi' | 'Paw 1'
  tes?: { lulus: number }
  langkah: Langkah[]
}

const nada = (suku: string, n: Nada, s: string): Langkah => ({ k: 'pilihNada', suku, n, s })
const beda = (benar: Bunyi, lain: Bunyi, s: string): Langkah => ({
  k: 'pilihBunyi',
  benar,
  lain,
  s,
})

const B = {
  ba: b('ba', 4),
  pa: b('pa', 4),
  du: b('du', 4),
  tu: b('tu', 4),
  gou: b('gou', 3),
  kou: b('kou', 3),
  ji: b('ji', 1),
  qi: b('qi', 1),
  xi: b('xi', 1),
  zhi: b('zhi', 1),
  chi: b('chi', 1),
  shi1: b('shi', 1),
  zi: b('zi', 4),
  zhi4: b('zhi', 4),
  si: b('si', 4),
  shi: b('shi', 4),
  lu: b('lu', 4),
  lv: b('lv', 4),
  xin: b('xin', 1),
  xing: b('xing', 1),
}

export const STASIUN: Sesi[] = [
  {
    id: 'n1',
    judul: 'Nada 1 dan 4',
    jenis: 'Nada',
    ikon: { nada: [1, 4] },
    langkah: [
      { k: 'nadaBaru', n: 1 },
      { k: 'nadaBaru', n: 4 },
      nada('ma', 1, 'f'),
      nada('ma', 4, 'm'),
      nada('ba', 4, 'f'),
      nada('shu', 1, 'f'),
      nada('mao', 4, 'm'),
      nada('guo', 1, 'f'),
    ],
  },
  {
    id: 'n2',
    judul: 'Nada 2 dan 3',
    jenis: 'Nada',
    ikon: { nada: [2, 3] },
    langkah: [
      { k: 'nadaBaru', n: 2 },
      { k: 'nadaBaru', n: 3 },
      nada('ma', 3, 'f'),
      nada('ma', 2, 'm'),
      nada('ba', 2, 'f'),
      nada('shu', 3, 'm'),
      nada('mao', 1, 'f'),
      nada('tang', 2, 'f'),
      nada('guo', 4, 'm'),
      nada('guo', 3, 'f'),
    ],
  },
  {
    id: 'n3',
    judul: 'Bunyi mirip',
    jenis: 'Nada',
    ikon: { py: 'b, p' },
    langkah: [
      {
        k: 'mirip',
        judul: 'Hembuskan napasnya',
        isi: 'Taruh tangan di depan mulut. Bunyi kanan meniup tanganmu, bunyi kiri tidak.',
        pasang: [
          [B.ba, B.pa],
          [B.du, B.tu],
          [B.gou, B.kou],
        ],
      },
      beda(B.pa, B.ba, 'f'),
      beda(B.du, B.tu, 'f'),
      beda(B.kou, B.gou, 'f'),
      {
        k: 'mirip',
        judul: 'Tekuk lidahnya',
        isi: 'Bunyi kanan diucapkan dengan ujung lidah ditekuk ke atas.',
        pasang: [
          [B.zi, B.zhi4],
          [B.si, B.shi],
        ],
      },
      beda(B.shi, B.si, 'x'),
      beda(B.zi, B.zhi4, 'f'),
      {
        k: 'mirip',
        judul: 'Bibir bundar',
        isi: 'ü itu bunyi “i” dengan bibir bundar seperti mau bilang “u”.',
        pasang: [[B.lu, B.lv]],
      },
      beda(B.lv, B.lu, 'f'),
      beda(B.xing, B.xin, 'x'),
      beda(B.qi, B.chi, 'f'),
    ],
  },
  {
    id: 'n4',
    judul: 'Tes nada',
    jenis: 'Nada',
    ikon: { nada: [1, 2, 3, 4] },
    tes: { lulus: 8 },
    langkah: [
      nada('qing', 4, 'h'),
      nada('fei', 1, 'x'),
      nada('tu', 2, 'h'),
      nada('wen', 3, 'x'),
      nada('yi', 2, 'x'),
      nada('ji', 4, 'x'),
      nada('qing', 1, 'x'),
      nada('fei', 3, 'h'),
      beda(B.tu, B.du, 'x'),
      beda(B.si, B.shi, 'x'),
    ],
  },
]

export interface Hanzi {
  arti: string
  /** Goresan terakhir (eksklusif) milik bagian pertama; tanpa ini hurufnya satu bentuk utuh. */
  batas?: number
  bagian?: [string, string]
  cerita: string
}
export const HANZI: Record<string, Hanzi> = {
  你: {
    arti: 'kamu',
    batas: 2,
    bagian: ['orang', 'bunyi'],
    cerita: 'Di kiri ada orang berdiri: lawan bicaramu.',
  },
  好: {
    arti: 'baik',
    batas: 3,
    bagian: ['perempuan', 'anak'],
    cerita: 'Ibu dan anak bersama, jadi “baik”.',
  },
  我: { arti: 'aku', cerita: 'Dulu gambar senjata bergerigi, lalu dipinjam untuk kata “aku”.' },
  叫: {
    arti: 'bernama, memanggil',
    batas: 3,
    bagian: ['mulut', 'bunyi'],
    cerita: 'Memanggil itu pakai mulut.',
  },
  您: {
    arti: 'kamu (sopan)',
    batas: 7,
    bagian: ['kamu', 'hati'],
    cerita: '你 yang ditaruh di atas hati, jadi lebih sopan.',
  },
  见: {
    arti: 'bertemu',
    batas: 2,
    bagian: ['mata', 'kaki'],
    cerita: 'Mata yang berjalan dengan dua kaki: pergi bertemu.',
  },
}

const artiKe = (h: string, lain: string[]): Langkah => ({
  k: 'pilih',
  minta: `Mana yang artinya “${HANZI[h]!.arti}”?`,
  opsi: [{ zh: h }, ...lain.map((zh) => ({ zh }))],
  pinyin: false,
  jelas: `${h} (${PINYIN[h]}) artinya ${HANZI[h]!.arti}.`,
})
const keArti = (h: string, lain: string[]): Langkah => ({
  k: 'pilih',
  minta: 'Apa artinya?',
  zh: h,
  opsi: [{ teks: HANZI[h]!.arti }, ...lain.map((l) => ({ teks: HANZI[l]!.arti }))],
  pinyin: false,
  jelas: `${h} (${PINYIN[h]}) artinya ${HANZI[h]!.arti}.`,
})
const dengarKe = (h: string, lain: string[]): Langkah => ({
  k: 'pilih',
  minta: 'Hanzi mana yang kamu dengar?',
  klip: ucap(h, 'm'),
  opsi: [{ zh: h }, ...lain.map((zh) => ({ zh }))],
  pinyin: false,
  jelas: `Yang terdengar ${PINYIN[h]}: ${h}, ${HANZI[h]!.arti}.`,
})

export const SESI_HANZI: Sesi[] = [
  {
    id: 'h1',
    judul: 'Kenalan 1',
    jenis: 'Hanzi',
    ikon: { zh: '你好我' },
    langkah: [
      { k: 'hanzi', h: '你' },
      { k: 'tulis', h: '你', pandu: true },
      { k: 'hanzi', h: '好' },
      { k: 'tulis', h: '好', pandu: true },
      artiKe('你', ['好', '他']),
      { k: 'hanzi', h: '我' },
      { k: 'tulis', h: '我', pandu: true },
      keArti('好', ['你', '我']),
      artiKe('我', ['你', '她']),
    ],
  },
  {
    id: 'h2',
    judul: 'Kenalan 2',
    jenis: 'Hanzi',
    ikon: { zh: '叫您见' },
    langkah: [
      { k: 'hanzi', h: '叫' },
      { k: 'tulis', h: '叫', pandu: true },
      { k: 'hanzi', h: '您' },
      { k: 'tulis', h: '您', pandu: true },
      artiKe('您', ['你', '他']),
      { k: 'hanzi', h: '见' },
      { k: 'tulis', h: '见', pandu: true },
      keArti('叫', ['见', '我']),
      artiKe('见', ['叫', '好']),
    ],
  },
  {
    id: 'h3',
    judul: 'Sesi berikutnya, tanpa pinyin',
    jenis: 'Hanzi',
    ikon: { zh: '?' },
    langkah: [
      keArti('你', ['我', '您']),
      dengarKe('好', ['我', '叫']),
      { k: 'tulis', h: '你', pandu: false },
      artiKe('您', ['你', '好']),
      dengarKe('见', ['叫', '您']),
      keArti('我', ['你', '叫']),
      { k: 'tulis', h: '好', pandu: false },
      artiKe('叫', ['见', '她']),
    ],
  },
]

export const PAW: Sesi[] = [
  {
    id: 'p1',
    judul: 'Menyapa',
    jenis: 'Paw 1',
    ikon: { zh: '你好' },
    langkah: [
      { k: 'kata', zh: '你好', arti: 'halo', bagian: '你 kamu + 好 baik', klip: ucap('你好！') },
      {
        k: 'kartu',
        judul: 'Dua nada 3 berdampingan',
        isi: 'Nada 3 yang pertama diucapkan naik, seperti nada 2. Tulisannya tetap.',
        contoh: [{ py: 'nǐ hǎo', zh: '你好', arti: 'terdengar ní hǎo', klip: ucap('你好！', 'm') }],
      },
      {
        k: 'pilih',
        minta: 'Apa artinya?',
        klip: ucap('你好！', 'm'),
        opsi: [{ teks: 'Halo!' }, { teks: 'Sampai jumpa!' }, { teks: 'Terima kasih!' }],
        jelas: '你好 dipakai untuk menyapa teman sebaya.',
      },
      {
        k: 'kata',
        zh: '您好',
        arti: 'halo (sopan)',
        bagian: '您 kamu, lebih sopan + 好 baik',
        klip: ucap('您好！'),
      },
      {
        k: 'pilih',
        minta: 'Kamu bertemu guru. Bilang apa?',
        opsi: [{ zh: '您好！' }, { zh: '你好！' }, { zh: '再见！' }],
        jelas: 'Ke guru dan orang yang lebih tua pakai 您.',
      },
      {
        k: 'kata',
        zh: '再见',
        arti: 'sampai jumpa',
        bagian: '再 lagi + 见 bertemu',
        klip: ucap('再见！'),
      },
      {
        k: 'pilih',
        minta: 'Apa artinya?',
        zh: '再见！',
        opsi: [{ teks: 'Sampai jumpa!' }, { teks: 'Halo!' }, { teks: 'Sama-sama!' }],
        jelas: '再见 itu “bertemu lagi”, jadi sampai jumpa.',
      },
      {
        k: 'pilih',
        minta: 'Mana yang kamu dengar?',
        klip: ucap('您好！', 'm'),
        opsi: [{ zh: '您好！' }, { zh: '你好！' }, { zh: '再见！' }],
        jelas: 'Yang terdengar nín hǎo, pakai 您.',
      },
    ],
  },
  {
    id: 'p2',
    judul: 'Sebut namamu',
    jenis: 'Paw 1',
    ikon: { zh: '我叫' },
    langkah: [
      { k: 'kata', zh: '我', arti: 'aku, saya', klip: ucap('我') },
      { k: 'kata', zh: '叫', arti: 'bernama', klip: ucap('叫') },
      {
        k: 'pilih',
        minta: 'Apa artinya?',
        zh: '叫',
        opsi: [{ teks: 'bernama' }, { teks: 'aku' }, { teks: 'kamu' }],
        jelas: '叫 artinya bernama.',
      },
      {
        k: 'pola',
        rumus: '我叫 + nama',
        arti: 'Nama saya ...',
        isi: 'Tidak perlu kata “adalah”. Langsung sebut namamu.',
        contoh: [
          { zh: '我叫丽娜。', arti: 'Nama saya Lina.', klip: ucap('我叫丽娜。') },
          { zh: '我叫王明。', arti: 'Nama saya Wang Ming.', klip: ucap('我叫王明。', 'm') },
        ],
      },
      {
        k: 'pilih',
        minta: 'Apa artinya?',
        zh: '我叫王明。',
        opsi: [
          { teks: 'Nama saya Wang Ming.' },
          { teks: 'Namamu Wang Ming.' },
          { teks: 'Halo, Wang Ming.' },
        ],
        jelas: '我 itu aku, jadi yang disebut nama sendiri.',
      },
      {
        k: 'susun',
        arti: 'Nama saya Lina.',
        ubin: ['我', '叫', '丽娜', '你'],
        jawab: ['我', '叫', '丽娜'],
        klip: ucap('我叫丽娜。'),
      },
      {
        k: 'pilih',
        minta: 'Lengkapi: 我＿＿王明。',
        teks: 'Nama saya Wang Ming.',
        opsi: [{ zh: '叫' }, { zh: '好' }, { zh: '见' }],
        jelas: 'Sebelum nama pakai 叫.',
      },
    ],
  },
  {
    id: 'p3',
    judul: 'Tanya nama',
    jenis: 'Paw 1',
    ikon: { zh: '名字' },
    langkah: [
      { k: 'kata', zh: '什么', arti: 'apa', klip: ucap('什么') },
      { k: 'kata', zh: '名字', arti: 'nama', klip: ucap('名字') },
      {
        k: 'pilih',
        minta: 'Apa artinya?',
        klip: ucap('名字', 'm'),
        opsi: [{ teks: 'nama' }, { teks: 'apa' }, { teks: 'bernama' }],
        jelas: '名字 (míngzi) artinya nama.',
      },
      {
        k: 'pola',
        rumus: '你叫什么名字？',
        arti: 'Siapa namamu?',
        isi: 'Kata tanya 什么 tetap di tempat jawabannya, tidak pindah ke depan.',
        contoh: [
          { zh: '你叫什么名字？', arti: 'Siapa namamu?', klip: ucap('你叫什么名字？') },
          { zh: '您叫什么名字？', arti: 'Siapa nama Anda?', klip: ucap('您叫什么名字？', 'm') },
        ],
      },
      {
        k: 'pilih',
        minta: 'Apa artinya?',
        zh: '你叫什么名字？',
        opsi: [{ teks: 'Siapa namamu?' }, { teks: 'Siapa namaku?' }, { teks: 'Namamu Wang Ming.' }],
        jelas: '你 itu kamu, jadi yang ditanya namamu.',
      },
      {
        k: 'susun',
        arti: 'Siapa namamu?',
        ubin: ['你', '叫', '什么', '名字', '我'],
        jawab: ['你', '叫', '什么', '名字'],
        klip: ucap('你叫什么名字？'),
      },
      {
        k: 'pilih',
        minta: 'Balas pertanyaan ini.',
        zh: '你叫什么名字？',
        klip: ucap('你叫什么名字？', 'm'),
        opsi: [{ zh: '我叫丽娜。' }, { zh: '你叫王明。' }, { zh: '再见，王明！' }],
        jelas: 'Dia tanya namamu, jawab pakai 我叫.',
      },
    ],
  },
  {
    id: 'p4',
    judul: 'Sopan santun',
    jenis: 'Paw 1',
    ikon: { zh: '谢谢' },
    langkah: [
      { k: 'kata', zh: '谢谢', arti: 'terima kasih', klip: ucap('谢谢') },
      {
        k: 'kata',
        zh: '不客气',
        arti: 'sama-sama',
        bagian: '不 tidak + 客气 sungkan',
        klip: ucap('不客气'),
      },
      {
        k: 'pilih',
        minta: 'Balas ucapan ini.',
        zh: '谢谢您！',
        klip: ucap('谢谢您！', 'm'),
        opsi: [{ zh: '不客气！' }, { zh: '谢谢您！' }, { zh: '您好！' }],
        jelas: '谢谢 dibalas dengan 不客气.',
      },
      {
        k: 'kata',
        zh: '请问',
        arti: 'permisi, mau tanya',
        bagian: '请 silakan + 问 bertanya',
        klip: ucap('请问'),
      },
      {
        k: 'pilih',
        minta: 'Apa artinya?',
        zh: '请问，你叫什么名字？',
        opsi: [
          { teks: 'Permisi, siapa namamu?' },
          { teks: 'Halo, siapa namamu?' },
          { teks: 'Permisi, namaku siapa?' },
        ],
        jelas: '请问 bikin pertanyaanmu sopan.',
      },
      {
        k: 'pilih',
        minta: 'Mana yang kamu dengar?',
        klip: ucap('不客气！', 'm'),
        opsi: [{ zh: '不客气！' }, { zh: '谢谢您！' }, { zh: '再见！' }],
        jelas: 'Yang terdengar bú kèqi, sama-sama.',
      },
    ],
  },
  {
    id: 'p5',
    judul: 'Ulangan Paw 1',
    jenis: 'Paw 1',
    ikon: { zh: '你好' },
    tes: { lulus: 8 },
    langkah: [
      {
        k: 'pilih',
        minta: 'Mana yang kamu dengar?',
        klip: ucap('你好，我叫丽娜。', 'm'),
        opsi: [{ zh: '你好，我叫丽娜。' }, { zh: '你好，你叫丽娜。' }, { zh: '再见，我叫丽娜。' }],
        jelas: 'Halo, nama saya Lina.',
      },
      {
        k: 'pilih',
        minta: 'Kamu bertemu guru. Bilang apa?',
        opsi: [{ zh: '您好！' }, { zh: '你好！' }, { zh: '谢谢！' }],
        jelas: 'Ke guru pakai 您.',
      },
      {
        k: 'susun',
        arti: 'Nama saya Wang Ming.',
        ubin: ['王明', '我', '叫', '你'],
        jawab: ['我', '叫', '王明'],
        klip: ucap('我叫王明。', 'm'),
      },
      artiKe('叫', ['见', '好']),
      {
        k: 'pilih',
        minta: 'Balas ucapan ini.',
        zh: '谢谢您！',
        klip: ucap('谢谢您！'),
        opsi: [{ zh: '不客气！' }, { zh: '请问！' }, { zh: '再见！' }],
        jelas: 'Terima kasih dibalas sama-sama.',
      },
      { k: 'tulis', h: '我', pandu: false },
      {
        k: 'pilih',
        minta: 'Apa artinya?',
        zh: '您叫什么名字？',
        opsi: [
          { teks: 'Siapa nama Anda?' },
          { teks: 'Siapa namaku?' },
          { teks: 'Nama Anda Lina.' },
        ],
        jelas: '您 itu kamu yang sopan.',
      },
      {
        k: 'susun',
        arti: 'Permisi, siapa namamu?',
        ubin: ['名字', '请问', '你', '什么', '叫'],
        jawab: ['请问', '你', '叫', '什么', '名字'],
        klip: ucap('请问，你叫什么名字？'),
      },
      dengarKe('见', ['叫', '您']),
      {
        k: 'pilih',
        minta: 'Pulang sekolah, kamu bilang apa ke teman?',
        opsi: [{ zh: '再见！' }, { zh: '你好！' }, { zh: '不客气！' }],
        jelas: '再见 untuk berpisah.',
      },
    ],
  },
]

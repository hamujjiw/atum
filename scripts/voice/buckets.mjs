// Klasifikasi ember indeks suara berdasarkan nomor paket asal (`pack % SPLIT`).
// Dipakai bersama oleh vite.config.ts (plugin pemecah indeks virtual), skrip repack, aplikasi, dan tes.
export const VOICE_PACK_SPLIT = 1000

export const VOICE_BUCKETS = [
  'core',
  'fukuoka',
  'hiroshima',
  'okayama',
  'kobe',
  'osaka',
  'kyoto',
  'nagoya',
  'kotoba-n3',
  'n2',
  'exams',
  'simulasi',
  'latsol',
  'focus',
  'jft',
]

export const VOICE_BUCKET_SET = new Set(VOICE_BUCKETS)

/** Memetakan nomor paket (termasuk paket lanjutan `+1000`) ke tepat satu ember indeks suara. */
export function classifyVoicePack(pack) {
  const base = ((pack % VOICE_PACK_SPLIT) + VOICE_PACK_SPLIT) % VOICE_PACK_SPLIT
  if (base === 0 || base === 300) return 'core'
  if ((base >= 1 && base <= 16) || (base >= 311 && base <= 334)) return 'fukuoka'
  if (base >= 17 && base <= 34) return 'hiroshima'
  if ((base >= 35 && base <= 50) || (base >= 161 && base <= 168)) return 'okayama'
  if ((base >= 51 && base <= 66) || (base >= 171 && base <= 194)) return 'kobe'
  if (base >= 67 && base <= 82) return 'jft'
  if (base >= 100 && base <= 149) return 'exams'
  if (base === 150 || base === 151 || base === 154 || base === 156 || base === 158)
    return 'simulasi'
  if (base === 152 || base === 153 || base === 155 || base === 157) return 'latsol'
  if (base >= 200 && base <= 299) return 'focus'
  if (base >= 350 && base <= 399) return 'kotoba-n3'
  if (base >= 400 && base <= 499) return 'osaka'
  if (base >= 500 && base <= 599) return 'kyoto'
  if (base >= 600 && base <= 649) return 'nagoya'
  if (base >= 650 && base <= 999) return 'n2'
  return 'core'
}

// Klip bersama yang direkam di paket kota/fitur lebih belakang (mis. `me|おだいじに` di paket 40 Okayama yang juga
// dipakai pilihan bersuara `simulasi-n5`), dipetakan ke ember kota paling awal yang memakainya. Tetap 1 klip = 1 ember
// tanpa menduplikasi berkas `.bin`; diverifikasi oleh `scripts/voice/check-played.mjs` saat `npm run check:content`.
export const VOICE_CLIP_BUCKET_OVERRIDES = Object.freeze({
  'me|いらっしゃいませ': 'fukuoka',
  'me|これはなんですか': 'fukuoka',
  'me|どういたしまして': 'fukuoka',
  'me|はい、そうです': 'fukuoka',
  'me|はじめまして': 'fukuoka',
  'slow:おいしいですか': 'fukuoka',
  'slow:くらい': 'fukuoka',
  'slow:このほんはやすいです': 'fukuoka',
  'slow:これはトイレじゃないです': 'fukuoka',
  'slow:ごろ': 'fukuoka',
  'slow:すみません、ここはどこですか': 'fukuoka',
  'slow:すみません、ゆっくりおねがいします': 'fukuoka',
  'slow:そうですか': 'fukuoka',
  'slow:はい、げんきです': 'fukuoka',
  'slow:はい、すこしわかります': 'fukuoka',
  'slow:はい、わかりました': 'fukuoka',
  'slow:ホテルはあそこです': 'fukuoka',
  'slow:ホテルはどうですか': 'fukuoka',
  'slow:ホテルはどこですか': 'fukuoka',
  いっしょにえいがをみませんか: 'fukuoka',
  一分: 'fukuoka',
  これはわたしのノートです: 'fukuoka',
  そのみせはたかいですか: 'fukuoka',
  'はい、びょういんです': 'fukuoka',
  まいあさコーヒーをのみます: 'fukuoka',
  ケータイはここです: 'fukuoka',
  ホテルはどうですか: 'fukuoka',
  三人: 'fukuoka',
  待つ: 'fukuoka',
  水をください: 'fukuoka',
  'me|いいえ、まだです': 'hiroshima',
  'me|おだいじに': 'hiroshima',
  'me|しんぱいしないでください': 'hiroshima',
  'slow:かぎがありません': 'hiroshima',
  'slow:じゅうにじにねます': 'hiroshima',
  'slow:とてもおいしいですよ': 'hiroshima',
  'slow:はい、がんばります': 'hiroshima',
  'slow:はなびはなんじからですか': 'hiroshima',
  'slow:すると': 'hiroshima',
  'slow:ひろしまのおこのみやきはおいしいですね': 'hiroshima',
  'slow:またあいましょう': 'hiroshima',
  'slow:らいしゅう、みやじまへいきましょう': 'hiroshima',
  この店のケーキはおいしいです: 'hiroshima',
  じゅうにじにねます: 'hiroshima',
  たなかさんは十時にねます: 'hiroshima',
  はこの中にケーキがあります: 'hiroshima',
  はなびはなんじからですか: 'hiroshima',
  ひるごはんは何時ですか: 'hiroshima',
  またあいましょう: 'hiroshima',
  'らいしゅう、みやじまへいきましょう': 'hiroshima',
  'me|いいですね。そうしましょう': 'okayama',
  'slow:じゅんびはもうできましたか': 'okayama',
  'slow:だし': 'okayama',
  'slow:のに': 'okayama',
  'おみやげです。どうぞ': 'okayama',
  'slow:いじんかんで、どのいえがいちばんゆうめいですか': 'kobe',
  'slow:かぐがないので、ふべんです': 'kobe',
  'slow:となりのひとのおかげで、とてもたすかります': 'kobe',
  'いじんかんで、どのいえがいちばんゆうめいですか': 'kobe',
  'となりのひとのおかげで、とてもたすかります': 'kobe',
  'わたしにとって、おおさかはとくべつなまちです': 'osaka',
  なごやへいくとしてもきょうとをわすれません: 'kyoto',
  'slow:いらい': 'kyoto',
  なごやのことをわすれまい: 'nagoya',
  飲む: 'fukuoka',
})

/** Memetakan sebuah kunci klip (dan paket asalnya) ke tepat satu ember indeks suara. */
export function classifyVoiceClip(key, pack) {
  return VOICE_CLIP_BUCKET_OVERRIDES[key] ?? classifyVoicePack(pack)
}

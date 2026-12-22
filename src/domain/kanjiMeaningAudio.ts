import type { Item } from './content'
import { furiganaParts } from './hints'

// Kata yang benar-benar memakai arti kanji yang diuji, bukan sekadar memuat hurufnya.
const meaningExamples: Readonly<Record<string, string>> = {
  毎: '毎日',
  日: '今日',
  学: '学生',
  曜: '土曜日',
  金: 'お金',
  週: '来週',
  食: '食べます',
  飲: '飲みます',
  友: '友だち',
  行: '行きます',
  電: '電気',
  校: '学校',
  好: '好き',
  高: '高い',
  新: '新しい',
  名: '名前',
  安: '安い',
  出: '出ます',
  口: '出口',
  入: '入ります',
  買: '買います',
  分: '何分',
  広: '広い',
  言: '言います',
  読: '読みます',
  聞: '聞きます',
  着: '着ます',
  長: '長い',
  乗: '乗ります',
  場: '乗り場',
  降: '降ります',
  近: '近い',
  作: '作ります',
  閉: '閉まります',
  調: '調べます',
  決: '決めます',
  年: '来年',
  晴: '晴れます',
  城: 'お城',
  練: '練習します',
  習: '練習します',
  軽: '軽い',
  考: '考えます',
  屋: 'パン屋',
  族: '家族',
  静: '静か',
  燃: '燃えるごみ',
  頼: '頼みます',
  伝: '伝えます',
  貸: '貸します',
  借: '借ります',
  返: '返します',
  届: '届きます',
  必: '必ず',
  忘: '忘れます',
  温: '温かい',
  冷: '冷たい',
  寝: '寝ます',
  病: '病院',
  痛: '痛い',
  登: '登ります',
  景: '景色',
  続: '続けます',
  暗: '暗い',
  曇: '曇り',
  変: '変わります',
  終: '終わります',
  説: '説明',
  明: '明るい',
  合: '場合',
  震: '地震',
  逃: '逃げます',
  全: '全部',
  険: '危険',
  待: '待ちます',
  忙: '忙しい',
  実: '実は',
  映: '映画',
  当: '当番',
  菜: '野菜',
  別: '別れます',
  発: '出発',
  戻: '戻ります',
  迎: '迎えます',
}

const otherMeaningExamples: Readonly<Record<string, string>> = {
  月: 'らいげつ', // 来月
}

/**
 * Bacaan kanji tunggal di kata yang mengajarkannya (遠 とお dari 遠い), bukan bacaan on pertamanya (えん) yang belum
 * pernah dikenalkan. Kosong untuk kata gabungan (学生): bacaannya tidak selalu bisa dibagi per huruf.
 */
export function taughtReading(item: Item): { kana: string; word: string } | undefined {
  const word = item.carrier ?? item.words?.find((entry) => entry.jp === item.example)
  if (!word || word.jp === item.jp) return undefined
  const kana = furiganaParts(word.jp, word.kana).find((part) => part.text === item.jp)?.reading
  return kana ? { kana, word: word.kana } : undefined
}

export function kanjiMeaningPrompt(
  item: Item,
  kana: string | undefined,
  hasRecording: (text: string) => boolean,
): { audio?: string; kana?: string | null } {
  // Kanji yang juga kata utuh (女 = おんな, 歯 = は) dibacakan sebagai kata itu sambil mempertahankan bacaan kana-nya.
  const reading = item.kana ?? item.audioText
  const word = item.example === item.jp ? reading : undefined
  if (word && hasRecording(item.audioText)) return { audio: item.audioText, kana: word }
  if (word && hasRecording(word)) return { audio: word, kana: word }

  // Kanji tunggal yang bukan kata (日) punya banyak bacaan: kata contohnya dibacakan tanpa ruby, supaya satu bacaan
  // (にち) tidak terkesan sebagai satu-satunya.
  const example =
    item.words?.find((entry) => entry.jp === meaningExamples[item.jp])?.kana ??
    otherMeaningExamples[item.jp]
  if (example && hasRecording(example)) return { audio: example, kana: null }
  const taught = word ? undefined : taughtReading(item)
  if (taught)
    return hasRecording(taught.word)
      ? { audio: taught.word, kana: taught.kana }
      : { kana: taught.kana }
  const direct = word ?? kana
  if (direct && hasRecording(direct)) return { audio: direct, kana: direct }
  return { kana: direct }
}

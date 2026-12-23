import { Fragment } from 'react'
import styles from './ExamMode.module.css'

/**
 * Teks Jepang ujian yang hanya dipenggal di spasi antarfrasa: tiap frasa tidak boleh pecah (`white-space: nowrap`),
 * lalu baris diseimbangkan (`text-wrap: balance`). Baris baru (\n) menjadi baris sendiri. `mark` bagian yang bergaris.
 */
/** Frasa lebih panjang dari ini boleh patah di dalamnya, supaya tidak lebih lebar dari layar 360 px. */
const LONG_PHRASE = 10

export function JpPhrases({ text, mark }: { text: string; mark?: string }) {
  // Hanya kemunculan pertama yang digaris: posisinya dihitung sekali dari teks utuh.
  const markAt = mark ? text.indexOf(mark) : -1
  const phrase = (part: string, start: number) => {
    const at = markAt >= start && markAt < start + part.length ? markAt - start : -1
    if (at < 0) return part
    return (
      <>
        {part.slice(0, at)}
        <u className={styles.mark}>{mark}</u>
        {part.slice(at + mark!.length)}
      </>
    )
  }
  return (
    <>
      {lines(text).map((line, lineIndex) => (
        <span key={lineIndex} className={styles.line}>
          {line.map(({ part, start, joined }, index) => (
            <Fragment key={index}>
              {index > 0 && (joined ? <wbr /> : ' ')}
              <span className={part.length > LONG_PHRASE ? styles.phraseLong : styles.phrase}>
                {phrase(part, start)}
              </span>
            </Fragment>
          ))}
        </span>
      ))}
    </>
  )
}

/**
 * Frasa per baris beserta posisinya di teks utuh. Spasi biasa dan spasi Jepang (U+3000) memisahkan frasa; sesudah
 * 、 dan 。 juga boleh pindah baris (`joined`: tanpa spasi), dengan tanda bacanya tetap ikut frasa sebelumnya.
 */
function lines(text: string) {
  const out: { part: string; start: number; joined: boolean }[][] = []
  let offset = 0
  for (const line of text.split('\n')) {
    const parts: { part: string; start: number; joined: boolean }[] = []
    // Kurung isian satu kesatuan: spasi di dalamnya bukan batas frasa.
    for (const match of line.matchAll(/(?:（\u3000+）|[^ \u3000])+/g)) {
      let start = offset + match.index
      const pieces = match[0]
        .match(/[^、。]+[、。]*|[、。]+/g)
        ?.flatMap((piece) =>
          piece.length > LONG_PHRASE ? piece.match(/.*?（\u3000+）[、。]*|.+/g)! : [piece],
        )
      pieces?.forEach((part, index) => {
        parts.push({ part, start, joined: index > 0 })
        start += part.length
      })
    }
    out.push(parts)
    offset += line.length + 1
  }
  return out
}

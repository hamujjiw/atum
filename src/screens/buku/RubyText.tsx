import { Fragment } from 'react'
import { Jp } from '@/components/ui'
import { KanjiRuby } from '@/components/ui/KanjiRuby'
import styles from './ListenBook.module.css'

const PART = /\{([^|}]+)\|([^}]+)\}/

/**
 * Kalimat Jepang dengan furigana yang ditulis di teksnya sendiri: `ここは {工場|こうじょう}です。` Baris hanya patah di
 * spasi antarkata.
 */
export function RubyText({ text, className }: { text: string; className?: string }) {
  return (
    <Jp className={className}>
      {text.split(' ').map((word, at) => (
        <Fragment key={at}>
          {at > 0 && ' '}
          <span className={styles.phrase}>
            {word
              .split(PART)
              .map((part, index, parts) =>
                index % 3 === 0 ? (
                  part
                ) : index % 3 === 1 ? (
                  <KanjiRuby key={index} text={part} kana={parts[index + 1]} />
                ) : null,
              )}
          </span>
        </Fragment>
      ))}
    </Jp>
  )
}

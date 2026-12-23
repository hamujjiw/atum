import { Icon, Jp } from '@/components/ui'
import type { Item } from '@/domain/content'
import { itemSound } from '@/domain/itemSound'
import { audioService } from '@/services'
import { t } from '@/strings'
import styles from './Hint.module.css'

interface HintBoxProps {
  ids: string[]
  items: Record<string, Item>
  fresh: boolean
}

export function HintBox({ ids, items, fresh }: HintBoxProps) {
  // Huruf yang kartunya sudah tampil tidak diulang: kotaknya hanya berisi huruf itu tanpa keterangan.
  const list = ids.flatMap((id) => items[id] ?? []).filter((item) => fresh || item.type !== 'kana')
  if (list.length === 0) return null
  const onlyKana = list.every((item) => item.type === 'kana')
  return (
    <div className={styles.intro}>
      <span className={styles.introChip}>
        <Icon name={fresh ? 'star' : 'bulb'} size={14} strokeWidth={2.6} />
        {fresh ? (onlyKana ? t.questions.newKana : t.questions.newWord) : t.teach.hint}
      </span>
      {list.map((item) => (
        <div key={item.id} className={styles.introRow}>
          <Jp className={styles.introJp}>
            {item.emoji && <span aria-hidden="true">{item.emoji} </span>}
            {item.jp}
          </Jp>
          {item.meaning && <span className={styles.introText}>{item.meaning}</span>}
          {item.type !== 'kana' && (
            <button
              type="button"
              className={styles.introListen}
              aria-label={t.common.listen}
              onClick={() => audioService.play(itemSound(item).text, itemSound(item))}
            >
              <Icon name="volume" size={20} />
            </button>
          )}
        </div>
      ))}
    </div>
  )
}

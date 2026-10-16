import { useState, type Ref } from 'react'
import { Button, Cat, Icon } from '@/components/ui'
import { nextChat } from '@/domain/chat'
import { SCENES } from '@/domain/scene'
import { useAppState } from '@/hooks/useAppState'
import { useMascot } from '@/hooks/useMascot'
import { useStats } from '@/hooks/useStats'
import { course } from '@/services/local/contentService'
import { t } from '@/strings'
import { sceneUrl } from '../chat/scenes'
import styles from './Home.module.css'

/** Tawaran yang ditutup tidak muncul lagi sampai aplikasi dibuka ulang. */
const dismissed = new Set<number>()

/**
 * Kartu besar tawaran ngobrol dengan kucing lain, di peta setelah unit yang sedang berjalan. Peta menggulir ke
 * kartu ini, jadi langsung terlihat begitu kembali ke peta.
 */
export function ChatOffer({ onStart, ref }: { onStart: () => void; ref?: Ref<HTMLElement> }) {
  const { progress } = useAppState()
  const mascot = useMascot()
  const { cat } = useStats()
  const [, setClosed] = useState(0)
  const offer = nextChat(course, progress, mascot)
  if (!offer || dismissed.has(offer.number)) return null
  const name = t.mascots[offer.partner].name
  const scene = SCENES[(offer.number * 5) % SCENES.length] ?? 'taman'

  return (
    <section ref={ref} className={styles.chatCard} aria-labelledby="ngobrol-judul">
      <div className={styles.chatScene}>
        <img className={styles.chatSceneImage} src={sceneUrl(scene)} alt="" />
        <span className={styles.chatChip}>
          <Icon name="chat" size={15} strokeWidth={2.6} />
          {t.chat.offerChip}
        </span>
        <span className={styles.chatCats}>
          <Cat
            mascot={offer.partner}
            stage="remaja"
            mood="cheer"
            size="var(--offer-cat)"
            label=""
          />
          <Cat stage={cat.stage} mood="happy" size="var(--offer-cat)" label="" />
        </span>
      </div>
      <div className={styles.chatBody}>
        <h2 id="ngobrol-judul" className={styles.chatTitle}>
          {t.chat.offerTitle(name)}
        </h2>
        <p className={styles.small}>{t.chat.offerBody(offer.unit.code)}</p>
        <Button block variant="success" onClick={onStart}>
          {t.chat.start}
        </Button>
        <Button
          block
          variant="ghost"
          onClick={() => {
            dismissed.add(offer.number)
            setClosed((value) => value + 1)
          }}
        >
          {t.chat.later}
        </Button>
      </div>
    </section>
  )
}

import { useEffect, useState } from 'react'
import { Button, Cat, Icon, Modal } from '@/components/ui'
import { nextChat } from '@/domain/chat'
import { SCENES } from '@/domain/scene'
import { useAppState } from '@/hooks/useAppState'
import { useMascot } from '@/hooks/useMascot'
import { useStats } from '@/hooks/useStats'
import { reducedMotion } from '@/lib/motion'
import { course } from '@/services/local/contentService'
import { t } from '@/strings'
import { sceneUrl } from '../chat/scenes'
import { postponedChats as postponed } from './chatOfferState'
import styles from './Home.module.css'

/** Jeda setelah peta tampil, supaya pop-up terasa muncul, bukan bagian dari halaman. */
const POP_DELAY_MS = 600

/**
 * Pop-up tawaran ngobrol dengan kucing lain di Belajar. Muncul sendiri saat peta sedang tenang (hadiah sudah
 * mendarat, tidak ada lembar lain yang terbuka), dan hilang saat Lain kali ditekan.
 */
export function ChatOffer({ ready, onStart }: { ready: boolean; onStart: () => void }) {
  const { progress } = useAppState()
  const mascot = useMascot()
  const { cat } = useStats()
  const [shown, setShown] = useState(false)
  const offer = nextChat(course, progress, mascot)
  const pending = offer !== null && !postponed.has(offer.number)

  useEffect(() => {
    if (!ready || !pending) return
    const timer = window.setTimeout(() => setShown(true), reducedMotion() ? 0 : POP_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [ready, pending])

  if (!offer) return null
  const name = t.mascots[offer.partner].name
  const scene = SCENES[(offer.number * 5) % SCENES.length] ?? 'taman'
  const later = () => {
    postponed.add(offer.number)
    setShown(false)
  }

  return (
    <Modal
      open={shown && pending && ready}
      onClose={later}
      showClose={false}
      className={styles.chatPop}
      title={t.chat.offerTitle(name)}
      banner={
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
      }
      actions={
        <>
          <Button block variant="success" onClick={onStart}>
            {t.chat.start}
          </Button>
          <Button block variant="ghost" onClick={later}>
            {t.chat.later}
          </Button>
        </>
      }
    >
      <p>{t.chat.offerBody(offer.unit.code)}</p>
    </Modal>
  )
}

import { useEffect } from 'react'
import { Button, Cat, Modal } from '@/components/ui'
import type { CostumeId } from '@/domain/costume'
import { audioService } from '@/services'
import { t } from '@/strings'
import styles from './CostumeReward.module.css'

/** Layar hadiah setelah membeli kostum: dipakai sekarang atau nanti. */
export function CostumeReward({
  costume,
  onWear,
  onClose,
}: {
  costume: CostumeId | null
  onWear: (costume: CostumeId) => void
  onClose: () => void
}) {
  useEffect(() => {
    if (costume) audioService.cue('celebrate')
  }, [costume])
  return (
    <Modal
      open={costume !== null}
      onClose={onClose}
      title={t.costumeReward.title}
      illustration={
        costume ? (
          <span className={styles.frame}>
            <Cat costume={costume} animated={false} size={160} label="" />
          </span>
        ) : undefined
      }
      actions={
        costume ? (
          <>
            <Button block onClick={() => onWear(costume)}>
              {t.costumeReward.wear}
            </Button>
            <Button block variant="ghost" onClick={onClose}>
              {t.costumeReward.later}
            </Button>
          </>
        ) : undefined
      }
    >
      {costume && (
        <>
          <strong className={styles.name}>{t.costumes[costume].name}</strong>
          <span className={styles.line}>{t.costumes[costume].line}</span>
        </>
      )}
    </Modal>
  )
}

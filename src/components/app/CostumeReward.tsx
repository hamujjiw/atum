import { useEffect } from 'react'
import { Button, Cat, Modal } from '@/components/ui'
import { soloWear } from '@/domain/closet'
import type { ItemId } from '@/domain/costume'
import { audioService } from '@/services'
import { t } from '@/strings'
import styles from './CostumeReward.module.css'

/** Layar hadiah setelah membeli barang: dipakai sekarang atau nanti. */
export function CostumeReward({
  item,
  onWear,
  onClose,
}: {
  item: ItemId | null
  onWear: (item: ItemId) => void
  onClose: () => void
}) {
  useEffect(() => {
    if (item) audioService.cue('celebrate')
  }, [item])
  return (
    <Modal
      open={item !== null}
      onClose={onClose}
      title={t.costumeReward.title}
      illustration={
        item ? (
          <span className={styles.frame}>
            <Cat wear={soloWear(item)} animated={false} size={160} label="" />
          </span>
        ) : undefined
      }
      actions={
        item ? (
          <>
            <Button block onClick={() => onWear(item)}>
              {t.costumeReward.wear}
            </Button>
            <Button block variant="ghost" onClick={onClose}>
              {t.costumeReward.later}
            </Button>
          </>
        ) : undefined
      }
    >
      {item && (
        <>
          <strong className={styles.name}>{t.items[item].name}</strong>
          <span className={styles.line}>{t.items[item].line}</span>
        </>
      )}
    </Modal>
  )
}

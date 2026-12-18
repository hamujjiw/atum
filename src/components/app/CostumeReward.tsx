import { useEffect } from 'react'
import { Button, Cat, Modal } from '@/components/ui'
import { catalogEntry } from '@/domain/closet'
import type { SetId } from '@/domain/costume'
import { cx } from '@/lib/cx'
import { audioService } from '@/services'
import { t } from '@/strings'
import styles from './CostumeReward.module.css'

/** Layar hadiah setelah membeli set: dipakai sekarang atau nanti. */
export function CostumeReward({
  item,
  onWear,
  onClose,
}: {
  item: SetId | null
  onWear: (item: SetId) => void
  onClose: () => void
}) {
  useEffect(() => {
    if (item) audioService.cue('celebrate')
  }, [item])
  const tier = item ? catalogEntry(item)?.tier : undefined
  return (
    <Modal
      open={item !== null}
      onClose={onClose}
      title={t.costumeReward.title}
      illustration={
        item ? (
          <span className={cx(styles.frame, tier && styles[`frame_${tier}`])}>
            <Cat
              wear={item}
              mood="happy"
              expression={
                tier === 'legendaris' || tier === 'eksklusif' || tier === 'langka'
                  ? 'starry'
                  : tier === 'spesial'
                    ? 'smug'
                    : 'happy'
              }
              animated={tier === 'legendaris'}
              size={160}
              label=""
            />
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
          <strong className={styles.name}>{t.sets[item].name}</strong>
          <span className={styles.line}>{t.sets[item].line}</span>
        </>
      )}
    </Modal>
  )
}

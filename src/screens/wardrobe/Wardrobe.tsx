import { useNavigate } from 'react-router'
import { Cat, Icon, IconButton } from '@/components/ui'
import { COSTUMES, type CostumeId } from '@/domain/costume'
import { useCloset } from '@/hooks/useCloset'
import { useCostume } from '@/hooks/useMascot'
import { cx } from '@/lib/cx'
import { progressService } from '@/services'
import { t } from '@/strings'
import styles from './Wardrobe.module.css'

function Slot({
  costume,
  placement,
  worn,
}: {
  costume: CostumeId
  placement: boolean
  worn: boolean
}) {
  const name = t.costumes[costume].name
  return (
    <button
      type="button"
      className={cx(styles.tile, worn && styles.worn, !worn && placement && styles.rare)}
      aria-pressed={worn}
      aria-label={worn ? t.wardrobe.wearing(name) : t.wardrobe.wear(name)}
      onClick={() => void progressService.setCostume(worn ? null : costume)}
    >
      {worn && (
        <span className={styles.check} aria-hidden="true">
          <Icon name="check" size={16} strokeWidth={3} />
        </span>
      )}
      <Cat costume={costume} animated={false} size={92} label="" />
      <span className={styles.name}>{name}</span>
      {placement && <span className={styles.sub}>{t.wardrobe.placement}</span>}
    </button>
  )
}

export function Wardrobe() {
  const navigate = useNavigate()
  const worn = useCostume()
  const { owned } = useCloset()
  // Sementara sampai Toko ada (PRD Kostum langkah 4): hanya kostum yang sudah dimiliki.
  const mine = COSTUMES.filter((id) => owned[id])
  return (
    <div className={styles.screen}>
      <header className={styles.top}>
        <IconButton
          icon="chevronLeft"
          label={t.wardrobe.back}
          onClick={() => navigate('/profil')}
        />
        <h1 className={styles.title}>{t.wardrobe.title}</h1>
      </header>
      <main className={styles.body}>
        <section className={cx(styles.preview, 'mizutama')}>
          <Cat size={180} label={worn ? t.costumes[worn].name : t.wardrobe.none} />
          <div className={styles.previewRow}>
            <span className={styles.chip}>
              {worn ? t.wardrobe.worn(t.costumes[worn].name) : t.wardrobe.none}
            </span>
            {worn && (
              <button
                type="button"
                className={styles.takeOff}
                onClick={() => void progressService.setCostume(null)}
              >
                {t.wardrobe.takeOff}
              </button>
            )}
          </div>
        </section>
        {mine.length > 0 && <p className={styles.intro}>{t.wardrobe.intro}</p>}
        {mine.length === 0 ? (
          <p className={styles.intro}>{t.wardrobe.empty}</p>
        ) : (
          <div className={styles.grid}>
            {mine.map((id) => (
              <Slot
                key={id}
                costume={id}
                placement={owned[id]?.from === 'placement'}
                worn={worn === id}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

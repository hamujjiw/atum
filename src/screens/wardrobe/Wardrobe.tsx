import { Fragment } from 'react'
import { useNavigate } from 'react-router'
import { CostumeFigure } from '@/components/app/CostumeReward'
import { Cat, Icon, IconButton, ProgressBar } from '@/components/ui'
import { citiesOf, cityOfStage, stageNumber } from '@/domain/city'
import { costumeShelves, type CostumeSlot } from '@/domain/costume'
import { useAppState } from '@/hooks/useAppState'
import { useCostume, usePuzzleSeed } from '@/hooks/useMascot'
import { useStats } from '@/hooks/useStats'
import { cx } from '@/lib/cx'
import { progressService } from '@/services'
import { course } from '@/services/local/contentService'
import { t } from '@/strings'
import styles from './Wardrobe.module.css'

function where(slot: CostumeSlot) {
  return slot.kind === 'placement'
    ? t.wardrobe.placement
    : t.wardrobe.pieces(slot.pieces.length, slot.total)
}

function Slot({ slot, worn }: { slot: CostumeSlot; worn: boolean }) {
  const { cat } = useStats()
  const name = t.costumes[slot.costume].name
  if (slot.owned) {
    return (
      <button
        type="button"
        className={cx(
          styles.tile,
          worn && styles.worn,
          !worn && slot.kind === 'placement' && styles.rare,
        )}
        aria-pressed={worn}
        aria-label={worn ? t.wardrobe.wearing(name) : t.wardrobe.wear(name)}
        onClick={() => void progressService.setCostume(worn ? null : slot.costume)}
      >
        {worn && (
          <span className={styles.check} aria-hidden="true">
            <Icon name="check" size={16} strokeWidth={3} />
          </span>
        )}
        <Cat stage={cat.stage} costume={slot.costume} animated={false} size={92} label="" />
        <span className={styles.name}>{name}</span>
        <span className={styles.sub}>{where(slot)}</span>
      </button>
    )
  }
  const pieces = slot.kind === 'stage' ? slot.pieces.length : 0
  const total = slot.kind === 'stage' ? slot.total : 1
  const status = where(slot)
  return (
    <div
      className={cx(styles.tile, styles.locked, pieces === 0 && styles.empty)}
      role="img"
      aria-label={t.wardrobe.lockedLabel(status)}
    >
      {pieces > 0 ? (
        <CostumeFigure costume={slot.costume} owned={false} size={92} />
      ) : (
        <span className={styles.lock}>
          <Icon name="lock" size={26} />
        </span>
      )}
      <span className={styles.name}>{t.wardrobe.secret}</span>
      {pieces > 0 && (
        <ProgressBar value={pieces / total} label={status} tone="gold" className={styles.bar} />
      )}
      <span className={styles.sub}>{status}</span>
    </div>
  )
}

export function Wardrobe() {
  const navigate = useNavigate()
  const { progress } = useAppState()
  const { cat } = useStats()
  const worn = useCostume()
  const shelves = costumeShelves(course, progress, usePuzzleSeed())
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
          <Cat
            stage={cat.stage}
            size={180}
            label={worn ? t.costumes[worn].name : t.wardrobe.none}
          />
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
        <p className={styles.intro}>{t.wardrobe.intro}</p>
        {shelves.map(({ stage, slots }, index) => {
          const city = cityOfStage(course, stage)
          const firstOfCity = index === 0 || cityOfStage(course, shelves[index - 1]!.stage) !== city
          return (
            <Fragment key={stage.id}>
              {firstOfCity && (
                <h2 className={styles.city}>
                  {citiesOf(course).find((meta) => meta.id === city)?.name}
                </h2>
              )}
              <section className={styles.shelf} aria-labelledby={`rak-${stage.id}`}>
                <div className={styles.shelfHead}>
                  <h3 id={`rak-${stage.id}`} className={styles.shelfTitle}>
                    {t.wardrobe.shelf(stageNumber(stage), stage.title)}
                  </h3>
                  <span className={styles.sub}>
                    {t.wardrobe.count(slots.filter((slot) => slot.owned).length, slots.length)}
                  </span>
                </div>
                <div className={styles.grid}>
                  {slots.map((slot) => (
                    <Slot key={slot.costume} slot={slot} worn={worn === slot.costume} />
                  ))}
                </div>
              </section>
            </Fragment>
          )
        })}
      </main>
    </div>
  )
}

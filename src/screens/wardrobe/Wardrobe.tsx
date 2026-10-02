import { useNavigate } from 'react-router'
import { CostumeFigure } from '@/components/app/CostumeReward'
import { Cat, Icon, IconButton, ProgressBar } from '@/components/ui'
import { costumeShelves, PUZZLE_PIECES, type CostumeSlot } from '@/domain/costume'
import { useAppState } from '@/hooks/useAppState'
import { useCostume } from '@/hooks/useMascot'
import { useStats } from '@/hooks/useStats'
import { cx } from '@/lib/cx'
import { progressService } from '@/services'
import { course } from '@/services/local/contentService'
import { t } from '@/strings/id'
import styles from './Wardrobe.module.css'

function where(slot: CostumeSlot) {
  if (slot.kind === 'unit') return t.wardrobe.unit(slot.unit.code)
  return slot.kind === 'placement' ? t.wardrobe.placement : t.wardrobe.special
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
  const pieces = slot.kind === 'unit' ? slot.pieces : 0
  const started = slot.kind === 'stage' || pieces > 0
  const status =
    slot.kind === 'stage'
      ? t.wardrobe.exam
      : pieces >= PUZZLE_PIECES
        ? t.wardrobe.needsTest
        : pieces > 0
          ? t.wardrobe.pieces(pieces)
          : where(slot)
  return (
    <div
      className={cx(styles.tile, styles.locked, slot.kind === 'stage' && styles.special)}
      role="img"
      aria-label={t.wardrobe.lockedLabel(`${where(slot)}, ${status}`)}
    >
      {started ? (
        <CostumeFigure costume={slot.costume} owned={false} size={92} />
      ) : (
        <span className={styles.lock}>
          <Icon name="lock" size={26} />
        </span>
      )}
      <span className={styles.name}>
        {slot.kind === 'stage' ? t.wardrobe.special : t.wardrobe.secret}
      </span>
      {slot.kind === 'unit' && pieces > 0 && pieces < PUZZLE_PIECES && (
        <ProgressBar
          value={pieces / PUZZLE_PIECES}
          label={t.wardrobe.pieces(pieces)}
          tone="gold"
          className={styles.bar}
        />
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
  const shelves = costumeShelves(course, progress)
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
        {shelves.map(({ stage, slots }) => (
          <section key={stage.id} className={styles.shelf} aria-labelledby={`rak-${stage.id}`}>
            <div className={styles.shelfHead}>
              <h2 id={`rak-${stage.id}`} className={styles.shelfTitle}>
                {t.wardrobe.shelf(stage.id, stage.title)}
              </h2>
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
        ))}
      </main>
    </div>
  )
}

import { useEffect, useId, useRef, useState } from 'react'
import { Button, Jp } from '@/components/ui'
import { JAPAN_SEASONS } from '@/domain/japanSeason'
import { useJapanSeason } from '@/hooks/useJapanSeason'
import { useKanjiLearned } from '@/hooks/useReadingAid'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import hintStyles from '@/components/exercises/Hint.module.css'
import styles from './SeasonStamp.module.css'

export function SeasonStamp({ compact = false }: { compact?: boolean }) {
  const season = useJapanSeason()
  const { kanji, kana } = JAPAN_SEASONS[season]
  const isKanjiLearned = useKanjiLearned()
  const learned = isKanjiLearned(kanji)
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const infoId = useId()

  useEffect(() => {
    if (!open) return
    const dismiss = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <div
      ref={root}
      className={styles.stamp}
      data-season={season}
      data-compact={compact || undefined}
    >
      <Button
        variant="ghost"
        size="icon"
        className={styles.button}
        aria-label={t.seasons.label}
        aria-expanded={open}
        aria-controls={infoId}
        aria-describedby={open ? infoId : undefined}
        onClick={() => setOpen(!open)}
      >
        <Jp className={styles.kanji}>
          {learned ? (
            kanji
          ) : (
            <ruby>
              {kanji}
              <rt>{kana}</rt>
            </ruby>
          )}
        </Jp>
      </Button>
      {open && (
        <span id={infoId} role="tooltip" className={cx(hintStyles.popover, styles.info)}>
          {t.seasons[season]}
        </span>
      )}
    </div>
  )
}

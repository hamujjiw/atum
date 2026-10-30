import { useId, useState } from 'react'
import { Cat } from '@/components/ui'
import { colorLabel, patternLabel } from './catLookLabels'
import { eyeColorOf, swatchOf } from '@/components/ui/coatArt'
import type { CatStage } from '@/domain/catGrowth'
import {
  CAT_NAME_MAX,
  COAT_IDS,
  colorOptions,
  EAR_IDS,
  EYE_IDS,
  PATTERN_IDS,
  TAIL_IDS,
  withPattern,
  type CatLook,
  type PatternId,
} from '@/domain/catLook'
import { MASCOTS, type MascotId } from '@/domain/mascot'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './CatLooks.module.css'

type Tab = 'trait' | 'pattern' | 'color' | 'eyes' | 'shape'

interface CatLooksProps {
  mascot: MascotId
  stage: CatStage
  look: CatLook
  name: string
  onLook: (look: CatLook) => void
  onName: (name: string) => void
  /** Kalau ada, sifat kucing (gerak diamnya) bisa dipilih di tab Sifat. */
  onMascot?: (mascot: MascotId) => void
}

/** Pratinjau kucing dengan pilihan corak, warna, mata, bentuk, dan nama. */
export function CatLooks({ mascot, stage, look, name, onLook, onName, onMascot }: CatLooksProps) {
  const inputId = useId()
  const tabs: Tab[] = onMascot
    ? ['trait', 'pattern', 'color', 'eyes', 'shape']
    : ['pattern', 'color', 'eyes', 'shape']
  const [tab, setTab] = useState<Tab>(tabs[0]!)
  // Corak asli hanya untuk pengguna lama yang sudah memakainya; kucing baru dibuat dari corak umum.
  const patterns = PATTERN_IDS.filter((pattern) => pattern !== 'asli' || look.pattern === 'asli')
  const colors = colorOptions(look.pattern)
  // Warna yang terakhir dipilih sendiri. Ganti corak tidak mengubahnya, jadi kembali ke corak yang punya
  // warna itu memakai warnanya lagi, dan semua contoh corak tampil dengan warna yang sama.
  const [preferred, setPreferred] = useState(look.color)
  const asPattern = (pattern: PatternId) => withPattern({ ...look, color: preferred }, pattern)

  return (
    <div className={styles.root}>
      <div className={styles.preview}>
        <Cat
          mascot={mascot}
          stage={stage}
          mood="idle"
          size={168}
          look={look}
          costume={null}
          label={t.look.preview}
        />
      </div>

      <div className={styles.nameRow}>
        <label htmlFor={inputId} className={styles.label}>
          {t.look.nameLabel}
        </label>
        <input
          id={inputId}
          className={styles.input}
          value={name}
          maxLength={CAT_NAME_MAX}
          placeholder={t.look.namePlaceholder}
          autoComplete="off"
          onChange={(event) => onName(event.target.value)}
        />
      </div>

      <div
        className={styles.tabs}
        role="tablist"
        aria-label={t.look.parts}
        onKeyDown={(event) => {
          const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
          if (!step) return
          const next = tabs[(tabs.indexOf(tab) + step + tabs.length) % tabs.length]!
          setTab(next)
          document.getElementById(`${inputId}-${next}`)?.focus()
        }}
      >
        {tabs.map((value) => (
          <button
            key={value}
            id={`${inputId}-${value}`}
            type="button"
            role="tab"
            aria-selected={tab === value}
            aria-controls={`${inputId}-panel`}
            tabIndex={tab === value ? 0 : -1}
            className={cx(styles.tab, tab === value && styles.tabOn)}
            onClick={() => setTab(value)}
          >
            {t.look.tab[value]}
          </button>
        ))}
      </div>

      <div
        id={`${inputId}-panel`}
        role="tabpanel"
        aria-labelledby={`${inputId}-${tab}`}
        className={styles.panel}
      >
        {tab === 'trait' && onMascot && (
          <div className={styles.traits} role="radiogroup" aria-label={t.look.trait}>
            {MASCOTS.map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={mascot === value}
                className={cx(styles.chip, styles.traitChip, mascot === value && styles.on)}
                onClick={() => onMascot(value)}
              >
                <span>{t.mascots[value].trait}</span>
                <span className={styles.traitBody}>{t.look.traitBody[value]}</span>
              </button>
            ))}
          </div>
        )}

        {tab === 'pattern' && (
          <div className={styles.field} role="radiogroup" aria-label={t.look.pattern}>
            <span className={styles.label} aria-hidden="true">
              {t.look.pattern}
              <span className={styles.value}>{patternLabel(mascot, look.pattern)}</span>
            </span>
            <div className={styles.tiles}>
              {patterns.map((pattern) => (
                <button
                  key={pattern}
                  type="button"
                  role="radio"
                  aria-checked={look.pattern === pattern}
                  aria-label={patternLabel(mascot, pattern)}
                  className={cx(styles.tile, look.pattern === pattern && styles.on)}
                  onClick={() => onLook(asPattern(pattern))}
                >
                  <Cat
                    mascot={mascot}
                    stage="remaja"
                    face
                    animated={false}
                    size={46}
                    look={look.pattern === pattern ? look : asPattern(pattern)}
                    costume={null}
                    label=""
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'color' &&
          (colors.length ? (
            <div className={styles.field} role="radiogroup" aria-label={t.look.color}>
              <span className={styles.label} aria-hidden="true">
                {t.look.color}
                <span className={styles.value}>{colorLabel(look.pattern, look.color)}</span>
              </span>
              <div className={styles.swatches}>
                {colors.map((color) => {
                  const [main, second] = swatchOf(look.pattern, color)
                  return (
                    <button
                      key={color}
                      type="button"
                      role="radio"
                      aria-checked={look.color === color}
                      aria-label={colorLabel(look.pattern, color)}
                      className={cx(styles.swatch, look.color === color && styles.on)}
                      style={{ background: `linear-gradient(135deg, ${main} 52%, ${second} 52%)` }}
                      onClick={() => {
                        setPreferred(color)
                        onLook({ ...look, color })
                      }}
                    />
                  )
                })}
              </div>
            </div>
          ) : (
            <p className={styles.note}>{t.look.originalColor(t.mascots[mascot].name)}</p>
          ))}

        {tab === 'eyes' && (
          <div className={styles.field} role="radiogroup" aria-label={t.look.eyes}>
            <span className={styles.label} aria-hidden="true">
              {t.look.eyes}
              <span className={styles.value}>{t.look.eyeName[look.eyes]}</span>
            </span>
            <div className={styles.swatches}>
              {EYE_IDS.map((eyes) => (
                <button
                  key={eyes}
                  type="button"
                  role="radio"
                  aria-checked={look.eyes === eyes}
                  aria-label={t.look.eyeName[eyes]}
                  className={cx(styles.swatch, styles.eye, look.eyes === eyes && styles.on)}
                  style={{ background: eyeColorOf(mascot, eyes) }}
                  onClick={() => onLook({ ...look, eyes })}
                />
              ))}
            </div>
          </div>
        )}

        {tab === 'shape' && (
          <div className={styles.shape}>
            <Choice
              label={t.look.coat}
              value={look.coat}
              options={COAT_IDS.map((value) => ({ value, label: t.look.coatName[value] }))}
              onChange={(coat) => onLook({ ...look, coat })}
            />
            <Choice
              label={t.look.ears}
              value={look.ears}
              options={EAR_IDS.map((value) => ({ value, label: t.look.earName[value] }))}
              onChange={(ears) => onLook({ ...look, ears })}
            />
            <Choice
              label={t.look.tail}
              value={look.tail}
              options={TAIL_IDS.map((value) => ({ value, label: t.look.tailName[value] }))}
              onChange={(tail) => onLook({ ...look, tail })}
            />
          </div>
        )}
      </div>
    </div>
  )
}

function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}) {
  return (
    <div className={styles.row} role="radiogroup" aria-label={label}>
      <span className={styles.label} aria-hidden="true">
        {label}
      </span>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          className={cx(styles.chip, option.value === value && styles.on)}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

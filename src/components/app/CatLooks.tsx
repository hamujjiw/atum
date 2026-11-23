import { useId, useState, type ReactNode } from 'react'
import { Cat, ChoiceButton, Icon } from '@/components/ui'
import { colorLabel, patternLabel } from './catLookLabels'
import {
  CAT_NAME_MAX,
  COAT_IDS,
  colorOptions,
  EAR_IDS,
  eyeOptions,
  PATTERN_IDS,
  TAIL_IDS,
  withColor,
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
  look: CatLook
  name: string
  onLook: (look: CatLook) => void
  onName: (name: string) => void
  /** Kalau ada, sifat kucing (gerak diamnya) bisa dipilih di tab Sifat. */
  onMascot?: (mascot: MascotId) => void
}

const TAB_ICONS: Record<Tab, ReactNode> = {
  trait: <Icon name="star" size={22} />,
  pattern: <Icon name="pattern" size={22} />,
  color: <Icon name="color" size={22} />,
  eyes: <Icon name="eye" size={22} />,
  shape: <Icon name="shape" size={22} />,
}

/** Pratinjau kucing dengan pilihan sifat, corak, warna, mata, bentuk, dan nama, seperti lemari avatar. */
export function CatLooks({ mascot, look, name, onLook, onName, onMascot }: CatLooksProps) {
  const inputId = useId()
  const tabs: Tab[] = onMascot
    ? ['trait', 'pattern', 'color', 'eyes', 'shape']
    : ['pattern', 'color', 'eyes', 'shape']
  const [tab, setTab] = useState<Tab>(tabs[0]!)
  const [reaction, setReaction] = useState(0)
  // Corak asli hanya untuk pengguna lama yang sudah memakainya; kucing baru dibuat dari corak umum.
  const patterns = PATTERN_IDS.filter((pattern) => pattern !== 'asli' || look.pattern === 'asli')
  const colors = colorOptions(look.pattern)
  const eyes = eyeOptions(look)
  // Warna yang terakhir dipilih sendiri. Ganti corak tidak mengubahnya, jadi kembali ke corak yang punya
  // warna itu memakai warnanya lagi, dan semua contoh corak tampil dengan warna yang sama.
  const [preferred, setPreferred] = useState(look.color)
  const asPattern = (pattern: PatternId) => withPattern({ ...look, color: preferred }, pattern)

  const face = (preview: CatLook, size = 48) => (
    <Cat mascot={mascot} face animated={false} size={size} look={preview} wear={null} label="" />
  )
  const body = (preview: CatLook, who = mascot) => (
    <Cat
      mascot={who}
      mood="idle"
      animated={false}
      size="var(--look-tile-cat, 48px)"
      look={preview}
      wear={null}
      label=""
    />
  )

  return (
    <div className={styles.shell}>
      <div className={styles.root}>
        <div className={cx(styles.stage, 'mizutama')}>
          <span className={styles.floor} aria-hidden="true" />
          <div key={reaction} className={cx(styles.hero, reaction > 0 && styles.react)}>
            <Cat
              mascot={mascot}
              mood="idle"
              size="var(--look-cat, 184px)"
              look={look}
              wear={null}
              label={t.look.preview}
            />
          </div>
          <label className={styles.namePill}>
            <span className="sr-only">{t.look.nameLabel}</span>
            <input
              id={inputId}
              className={styles.input}
              value={name}
              maxLength={CAT_NAME_MAX}
              placeholder={t.look.namePlaceholder}
              autoComplete="off"
              onChange={(event) => onName(event.target.value)}
            />
            <Icon name="pencil" size={18} className={styles.pencil} />
          </label>
        </div>

        <div className={styles.side}>
          <div
            className={styles.tabs}
            role="tablist"
            aria-label={t.look.parts}
            onKeyDown={(event) => {
              const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
              if (!step && event.key !== 'Home' && event.key !== 'End') return
              event.preventDefault()
              const next =
                event.key === 'Home'
                  ? tabs[0]!
                  : event.key === 'End'
                    ? tabs.at(-1)!
                    : tabs[(tabs.indexOf(tab) + step + tabs.length) % tabs.length]!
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
                <span className={styles.tabIcon}>{TAB_ICONS[value]}</span>
                <span>{t.look.tab[value]}</span>
              </button>
            ))}
          </div>

          <div
            id={`${inputId}-panel`}
            key={tab}
            role="tabpanel"
            aria-labelledby={`${inputId}-${tab}`}
            className={styles.panel}
            onClick={(event) => {
              if ((event.target as HTMLElement).closest('[role="radio"]')) {
                setReaction((value) => value + 1)
              }
            }}
          >
            {tab === 'trait' && onMascot && (
              <>
                <p className={styles.note} aria-live="polite">
                  {t.look.traitBody[mascot]}
                </p>
                <Group label={t.look.trait} columns={2}>
                  {MASCOTS.map((value) => (
                    <Tile
                      key={value}
                      on={mascot === value}
                      label={t.mascots[value].trait}
                      detail={t.look.traitBody[value]}
                      onSelect={() => onMascot(value)}
                    >
                      {body(look, value)}
                    </Tile>
                  ))}
                </Group>
              </>
            )}

            {tab === 'pattern' && (
              <Group label={t.look.pattern} columns={patterns.length % 4 === 0 ? 4 : 3}>
                {patterns.map((pattern) => (
                  <Tile
                    key={pattern}
                    on={look.pattern === pattern}
                    label={patternLabel(mascot, pattern)}
                    onSelect={() => onLook(asPattern(pattern))}
                  >
                    {face(look.pattern === pattern ? look : asPattern(pattern))}
                  </Tile>
                ))}
              </Group>
            )}

            {tab === 'color' &&
              (colors.length ? (
                <Group label={t.look.color} columns={colors.length % 4 === 0 ? 4 : 3}>
                  {colors.map((color) => (
                    <Tile
                      key={color}
                      on={look.color === color}
                      label={colorLabel(look.pattern, color)}
                      onSelect={() => {
                        setPreferred(color)
                        onLook(withColor(look, color))
                      }}
                    >
                      {face(withColor(look, color))}
                    </Tile>
                  ))}
                </Group>
              ) : (
                <p className={styles.note}>{t.look.originalColor(t.mascots[mascot].name)}</p>
              ))}

            {tab === 'eyes' && (
              <Group label={t.look.eyes} columns={eyes.length % 4 === 0 ? 4 : 3}>
                {eyes.map((eyes) => (
                  <Tile
                    key={eyes}
                    on={look.eyes === eyes}
                    label={t.look.eyeName[eyes]}
                    onSelect={() => onLook({ ...look, eyes })}
                  >
                    <span className={styles.eyeZoom}>{face({ ...look, eyes }, 96)}</span>
                  </Tile>
                ))}
              </Group>
            )}

            {tab === 'shape' && (
              <>
                <Group label={t.look.coat} columns={2} compact>
                  {COAT_IDS.map((coat) => (
                    <Tile
                      key={coat}
                      on={look.coat === coat}
                      label={t.look.coatName[coat]}
                      onSelect={() => onLook({ ...look, coat })}
                    >
                      {body({ ...look, coat })}
                    </Tile>
                  ))}
                </Group>
                <Group label={t.look.ears} columns={2} compact>
                  {EAR_IDS.map((ears) => (
                    <Tile
                      key={ears}
                      on={look.ears === ears}
                      label={t.look.earName[ears]}
                      onSelect={() => onLook({ ...look, ears })}
                    >
                      {face({ ...look, ears })}
                    </Tile>
                  ))}
                </Group>
                <Group label={t.look.tail} columns={2} compact>
                  {TAIL_IDS.map((tail) => (
                    <Tile
                      key={tail}
                      on={look.tail === tail}
                      label={t.look.tailName[tail]}
                      onSelect={() => onLook({ ...look, tail })}
                    >
                      {body({ ...look, tail })}
                    </Tile>
                  ))}
                </Group>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function Group({
  label,
  columns,
  compact = false,
  children,
}: {
  label: string
  columns: number
  compact?: boolean
  children: ReactNode
}) {
  return (
    <section className={cx(styles.group, compact && styles.compact)}>
      <h3 className={compact ? styles.groupTitle : 'sr-only'}>{label}</h3>
      <div
        className={styles.tiles}
        role="radiogroup"
        aria-label={label}
        style={{ '--cols': columns } as React.CSSProperties}
      >
        {children}
      </div>
    </section>
  )
}

function Tile({
  on,
  label,
  detail,
  onSelect,
  children,
}: {
  on: boolean
  label: string
  detail?: string
  onSelect: () => void
  children: ReactNode
}) {
  return (
    <ChoiceButton
      role="radio"
      aria-checked={on}
      aria-pressed={undefined}
      state={on ? 'selected' : 'idle'}
      className={cx(styles.tile, on && styles.on)}
      onClick={onSelect}
    >
      <span className={styles.tileContent}>
        <span className={styles.art}>{children}</span>
        <span className={styles.tileLabel}>{label}</span>
        {detail && <span className="sr-only">{detail}</span>}
      </span>
      {on && (
        <span className={styles.check} aria-hidden="true">
          <Icon name="check" size={14} strokeWidth={3} />
        </span>
      )}
    </ChoiceButton>
  )
}

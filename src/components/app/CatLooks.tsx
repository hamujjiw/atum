import { useId, useState, type ReactNode } from 'react'
import { Cat, Icon, Paw } from '@/components/ui'
import { colorLabel, patternLabel } from './catLookLabels'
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

const TAB_ICONS: Record<Tab, ReactNode> = {
  trait: <Paw size={22} />,
  pattern: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M8 6.5l1.5 3M12 4.5v4M16 6.5l-1.5 3M4.5 13h3M16.5 13h3" />
    </svg>
  ),
  color: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3.5c3.6 4.2 6 7.4 6 10.3a6 6 0 0 1-12 0c0-2.9 2.4-6.1 6-10.3z" />
      <path d="M9.4 14.5a2.6 2.6 0 0 0 2.6 2.6" />
    </svg>
  ),
  eyes: <Icon name="eye" size={22} />,
  shape: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4.5 19.5V7.5l4.5 4h6l4.5-4v12a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5z" />
    </svg>
  ),
}

/** Pratinjau kucing dengan pilihan sifat, corak, warna, mata, bentuk, dan nama, seperti lemari avatar. */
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

  const face = (preview: CatLook, size = 64) => (
    <Cat
      mascot={mascot}
      stage="remaja"
      face
      animated={false}
      size={size}
      look={preview}
      costume={null}
      label=""
    />
  )
  const body = (preview: CatLook, who = mascot, animated = false) => (
    <Cat
      mascot={who}
      stage={stage}
      mood="idle"
      animated={animated}
      size={96}
      look={preview}
      costume={null}
      label=""
    />
  )

  return (
    <div className={styles.shell}>
      <div className={styles.root}>
        <div className={cx(styles.stage, 'mizutama')}>
          <span className={styles.floor} aria-hidden="true" />
          <div className={styles.hero}>
            <Cat
              mascot={mascot}
              stage={stage}
              mood="idle"
              size="var(--look-cat, 184px)"
              look={look}
              costume={null}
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
            <svg className={styles.pencil} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 19l1-4L15.5 5.5a2.1 2.1 0 0 1 3 3L9 18z M14 7l3 3" />
            </svg>
          </label>
        </div>

        <div className={styles.side}>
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
          >
            {tab === 'trait' && onMascot && (
              <Group label={t.look.trait} columns={2}>
                {MASCOTS.map((value) => (
                  <Tile
                    key={value}
                    on={mascot === value}
                    label={t.mascots[value].trait}
                    detail={t.look.traitBody[value]}
                    onSelect={() => onMascot(value)}
                  >
                    {body(look, value, mascot === value)}
                  </Tile>
                ))}
              </Group>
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
                    {face(look.pattern === pattern ? look : asPattern(pattern), 56)}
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
                        onLook({ ...look, color })
                      }}
                    >
                      {face({ ...look, color })}
                    </Tile>
                  ))}
                </Group>
              ) : (
                <p className={styles.note}>{t.look.originalColor(t.mascots[mascot].name)}</p>
              ))}

            {tab === 'eyes' && (
              <Group label={t.look.eyes} columns={3}>
                {EYE_IDS.map((eyes) => (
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
                <Group label={t.look.coat} columns={2}>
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
                <Group label={t.look.ears} columns={2}>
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
                <Group label={t.look.tail} columns={2}>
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
  children,
}: {
  label: string
  columns: number
  children: ReactNode
}) {
  return (
    <section className={styles.group}>
      <h3 className={styles.groupTitle}>{label}</h3>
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
    <button
      type="button"
      role="radio"
      aria-checked={on}
      className={cx(styles.tile, on && styles.on)}
      onClick={onSelect}
    >
      <span className={styles.art}>{children}</span>
      <span className={styles.tileLabel}>{label}</span>
      {detail && <span className={styles.tileDetail}>{detail}</span>}
      {on && (
        <span className={styles.check} aria-hidden="true">
          <Icon name="check" size={14} strokeWidth={3} />
        </span>
      )}
    </button>
  )
}

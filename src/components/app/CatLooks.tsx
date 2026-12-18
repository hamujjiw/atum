import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { Cat, ChoiceButton, Icon } from '@/components/ui'
import { colorLabel, patternLabel } from './catLookLabels'
import {
  CAT_NAME_MAX,
  cleanCatName,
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
import { reducedMotion } from '@/lib/motion'
import { t } from '@/strings'
import styles from './CatLooks.module.css'

type Tab = 'trait' | 'pattern' | 'color' | 'eyes' | 'shape'

const STAGE_YAW_STEP = 9
const STAGE_YAW_MAX = 18

interface CatLooksProps {
  mascot: MascotId
  look: CatLook
  name: string
  onLook: (look: CatLook) => void
  onName: (name: string) => void
  /** Kalau ada, sifat kucing (gerak diamnya) bisa dipilih di tab Sifat. */
  onMascot?: (mascot: MascotId) => void
}

function TabGlyph({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={20}
      height={20}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  )
}

/** Ikon tab berbobot dan kepekatan seragam agar seluruh tab sejajar di mode terang maupun gelap. */
const TAB_ICONS: Record<Tab, ReactNode> = {
  trait: (
    <TabGlyph>
      <path
        d="M12 3.4l2.4 5 5.4.7-4 3.7 1 5.4L12 15.6l-4.8 2.6 1-5.4-4-3.7 5.4-.7z"
        fill="currentColor"
        fillOpacity={0.14}
      />
    </TabGlyph>
  ),
  pattern: (
    <TabGlyph>
      <rect
        x="3.6"
        y="3.6"
        width="16.8"
        height="16.8"
        rx="4.8"
        fill="currentColor"
        fillOpacity={0.14}
      />
      <path d="M4.2 11.4c2.8-1.5 5.7-4.4 7.2-7.2M7.8 19.8c4.2-2.2 9.8-7.8 12-12" />
    </TabGlyph>
  ),
  color: (
    <TabGlyph>
      <path
        d="M12 3.2C8.5 7.7 5.6 11.1 5.6 14.4a6.4 6.4 0 0 0 12.8 0c0-3.3-2.9-6.7-6.4-11.2z"
        fill="currentColor"
        fillOpacity={0.14}
      />
      <path d="M9.4 14.7a2.6 2.6 0 0 0 2 2.5" />
    </TabGlyph>
  ),
  eyes: (
    <TabGlyph>
      <path
        d="M2.8 12s3.5-5.6 9.2-5.6 9.2 5.6 9.2 5.6-3.5 5.6-9.2 5.6S2.8 12 2.8 12z"
        fill="currentColor"
        fillOpacity={0.14}
      />
      <circle cx="12" cy="12" r="2.6" fill="currentColor" />
    </TabGlyph>
  ),
  shape: (
    <TabGlyph>
      <path
        d="M5 10.2V5.4c0-.9 1-1.4 1.7-.9l3.1 2.2c1.4-.5 3-.5 4.4 0l3.1-2.2c.7-.5 1.7 0 1.7.9v4.8c.7 1.2 1 2.4 1 3.6 0 3.7-3.4 6-8 6s-8-2.3-8-6c0-1.2.3-2.4 1-3.6z"
        fill="currentColor"
        fillOpacity={0.14}
      />
    </TabGlyph>
  ),
}

const columnCount = (count: number) => (count % 4 === 0 ? 4 : Math.min(count, 3))

/** Pratinjau kucing dengan pilihan sifat, corak, warna, mata, bentuk, dan nama, seperti lemari avatar. */
export function CatLooks({ mascot, look, name, onLook, onName, onMascot }: CatLooksProps) {
  const inputId = useId()
  const heroRef = useRef<HTMLDivElement>(null)
  const tabs: Tab[] = onMascot
    ? ['trait', 'pattern', 'color', 'eyes', 'shape']
    : ['pattern', 'color', 'eyes', 'shape']
  const [tab, setTab] = useState<Tab>(tabs[0]!)
  // Corak asli hanya untuk pengguna lama yang sudah memakainya; kucing baru dibuat dari corak umum.
  const patterns = PATTERN_IDS.filter((pattern) => pattern !== 'asli' || look.pattern === 'asli')
  const colors = colorOptions(look.pattern)
  const eyes = eyeOptions(look)
  // Warna yang terakhir dipilih sendiri. Ganti corak tidak mengubahnya, jadi kembali ke corak yang punya
  // warna itu memakai warnanya lagi, dan semua contoh corak tampil dengan warna yang sama.
  const [preferred, setPreferred] = useState(look.color)
  const asPattern = (pattern: PatternId) => withPattern({ ...look, color: preferred }, pattern)

  // Selaras dengan pagar `allow2DEngine` di `CatRig.tsx` (`!face && !outfit && !host && look?.coat !== 'panjang'`).
  const canInteractStage = look.coat !== 'panjang'
  const [stageYaw, setStageYaw] = useState<number | undefined>(undefined)
  const [petSignal, setPetSignal] = useState(0)
  const [petting, setPetting] = useState(false)
  const [prevCanInteract, setPrevCanInteract] = useState(canInteractStage)
  if (canInteractStage !== prevCanInteract) {
    setPrevCanInteract(canInteractStage)
    setStageYaw(undefined)
    setPetting(false)
  }
  useEffect(() => {
    if (petSignal === 0) return
    const timer = window.setTimeout(() => setPetting(false), 1150)
    return () => window.clearTimeout(timer)
  }, [petSignal])

  const displayName = cleanCatName(name) || t.mascots[mascot].name
  const stepStageYaw = (delta: number) => {
    setStageYaw((current) => {
      const next = Math.max(-STAGE_YAW_MAX, Math.min(STAGE_YAW_MAX, (current ?? 0) + delta))
      return next === 0 ? undefined : next
    })
  }
  const resetStageYaw = () => {
    if (stageYaw !== undefined) setStageYaw(undefined)
  }
  const petCat = () => {
    setPetting(true)
    setPetSignal((count) => count + 1)
  }
  const handleStageKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      stepStageYaw(-STAGE_YAW_STEP)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      stepStageYaw(STAGE_YAW_STEP)
    } else if (event.key === 'Home') {
      event.preventDefault()
      setStageYaw(undefined)
    } else if (event.key === 'Escape' && stageYaw !== undefined) {
      event.preventDefault()
      event.stopPropagation()
      setStageYaw(undefined)
    }
  }
  const triggerReact = () => {
    const node = heroRef.current
    if (!node || !styles.react || reducedMotion()) return
    node.classList.remove(styles.react)
    void node.offsetWidth
    node.classList.add(styles.react)
  }

  const face = (preview: CatLook) => (
    <Cat
      mascot={mascot}
      face
      animated={false}
      size="var(--look-tile-face, 48px)"
      look={preview}
      wear={null}
      label=""
    />
  )
  const body = (preview: CatLook, who = mascot) => (
    <Cat
      mascot={who}
      mood="idle"
      animated={false}
      tight
      size="var(--look-tile-cat, 52px)"
      look={preview}
      wear={null}
      label=""
    />
  )

  return (
    <div className={styles.shell}>
      <div className={styles.root}>
        <div className={styles.stage}>
          <span
            className={cx(styles.stageHint, !canInteractStage && styles.stageHintHidden)}
            aria-hidden={!canInteractStage || undefined}
          >
            {t.wardrobe.stageHint}
          </span>
          <div
            className={styles.stageFrame}
            onPointerUp={resetStageYaw}
            onPointerCancel={resetStageYaw}
          >
            <div
              ref={heroRef}
              className={styles.hero}
              onAnimationEnd={(event) => {
                if (styles.react) event.currentTarget.classList.remove(styles.react)
              }}
            >
              <Cat
                mascot={mascot}
                mood="idle"
                expression={canInteractStage && petting ? 'happy' : undefined}
                size="100%"
                tight
                look={look}
                wear={null}
                interactive={canInteractStage}
                yawDeg={canInteractStage ? stageYaw : undefined}
                petSignal={canInteractStage ? petSignal : undefined}
                onPet={canInteractStage ? petCat : undefined}
                label={t.look.preview}
                className={styles.stageCat}
              />
            </div>
          </div>
          {canInteractStage && (
            <div
              className={styles.stageControls}
              role="group"
              aria-label={t.wardrobe.stageControls}
              onKeyDown={handleStageKeyDown}
              onPointerDown={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                className={styles.turnBtn}
                aria-label={t.wardrobe.turnLeft}
                onClick={() => stepStageYaw(-STAGE_YAW_STEP)}
              >
                <Icon name="chevronLeft" size={16} strokeWidth={2.6} />
              </button>
              <button
                type="button"
                className={styles.patBtn}
                aria-label={t.welcome.pet(displayName)}
                onClick={petCat}
              >
                <Icon name="heart" size={13} className={styles.patHeart} />
                <span>{t.wardrobe.pet}</span>
              </button>
              <button
                type="button"
                className={styles.turnBtn}
                aria-label={t.wardrobe.turnRight}
                onClick={() => stepStageYaw(STAGE_YAW_STEP)}
              >
                <Icon name="chevronRight" size={16} strokeWidth={2.6} />
              </button>
            </div>
          )}
          <span className="sr-only" aria-live="polite">
            {canInteractStage && petting ? t.wardrobe.petted(displayName) : ''}
          </span>
          <label className={styles.namePill} onPointerDown={(event) => event.stopPropagation()}>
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
              if ((event.target as HTMLElement).closest('[role="radio"]')) triggerReact()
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
              <Group label={t.look.pattern} columns={columnCount(patterns.length)}>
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
                <Group
                  label={t.look.color}
                  columns={columnCount(colors.length)}
                  single={colors.length === 1}
                >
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
              <Group
                label={t.look.eyes}
                columns={columnCount(eyes.length)}
                single={eyes.length === 1}
              >
                {eyes.map((value) => (
                  <Tile
                    key={value}
                    on={look.eyes === value}
                    label={t.look.eyeName[value]}
                    onSelect={() => onLook({ ...look, eyes: value })}
                  >
                    {face({ ...look, eyes: value })}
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
  single = false,
  children,
}: {
  label: string
  columns: number
  compact?: boolean
  single?: boolean
  children: ReactNode
}) {
  return (
    <section className={cx(styles.group, compact && styles.compact, single && styles.single)}>
      <h3 className={compact ? styles.groupTitle : 'sr-only'}>{label}</h3>
      <div
        className={styles.tiles}
        role="radiogroup"
        aria-label={label}
        style={{ '--cols': columns } as CSSProperties}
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
      className={styles.tile}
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

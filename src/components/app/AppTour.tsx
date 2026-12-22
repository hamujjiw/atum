import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button, Cat, Icon } from '@/components/ui'
import type { CatExpression } from '@/domain/mascot'
import { useInstallPrompt, type InstallGuide } from '@/hooks/useInstallPrompt'
import type { TourMode } from '@/domain/tabTour'
import { cx } from '@/lib/cx'
import { reducedMotion } from '@/lib/motion'
import { useNativeBack } from '@/lib/nativeBack'
import { cssRect, pageZoom, viewportHeight, viewportWidth } from '@/lib/zoom'
import { t } from '@/strings'
import { InstallSheet } from './InstallSheet'
import styles from './AppTour.module.css'

interface TourStepConfig {
  target: string | null
  /** Akhir aria-label sasaran, untuk elemen tanpa `data-tour`. */
  label?: () => string
  expression: CatExpression
  radius: 'pill' | 'card' | 'tab'
  kind?: 'install'
}

const INSTALL_TOUR_STEP: TourStepConfig = {
  target: null,
  expression: 'starry',
  radius: 'card',
  kind: 'install',
}

const TOUR_STEPS: Record<TourMode, readonly TourStepConfig[]> = {
  home: [
    { target: 'map', expression: 'happy', radius: 'pill' },
    { target: 'city', expression: 'starry', radius: 'card' },
    { target: 'buku-paw', expression: 'wink', radius: 'card' },
  ],
  kana: [
    { target: 'kana-start', expression: 'happy', radius: 'card' },
    { target: 'tab-bar', expression: 'wink', radius: 'tab' },
  ],
  letters: [
    { target: 'letters-tabs', label: () => t.kana.title, expression: 'happy', radius: 'tab' },
  ],
  review: [
    {
      target: 'review-tabs',
      label: () => t.exam.segmentLabel,
      expression: 'starry',
      radius: 'tab',
    },
  ],
  words: [{ target: 'word', expression: 'smug', radius: 'card' }],
  rank: [
    { target: 'rank-podium', expression: 'fired', radius: 'card' },
    { target: 'rank-goal', expression: 'starry', radius: 'card' },
  ],
  profile: [
    { target: 'profile-cat', label: () => t.profile.pet(''), expression: 'love', radius: 'card' },
    { target: 'profile-closet', label: () => t.wardrobe.title, expression: 'smug', radius: 'pill' },
  ],
}

interface Box {
  top: number
  left: number
  width: number
  height: number
  radius: number
}

interface CardPos {
  top: number
  left: number
  arrow: { side: 'top' | 'bottom' | 'left'; offset: number } | null
}

interface Layout {
  spot: Box | null
  card: CardPos
}

const SAFE = 12
const GAP = 14
const ARROW_INSET = 24
const DESKTOP_BREAKPOINT = 1024

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), Math.max(min, max))
}

function findVisibleTarget({ target, label }: TourStepConfig): HTMLElement | null {
  const candidates = document.querySelectorAll<HTMLElement>(
    label ? `main [aria-label$="${CSS.escape(label())}"]` : `[data-tour="${target}"]`,
  )
  for (const el of candidates) {
    const rect = el.getBoundingClientRect()
    if (rect.width > 0 && rect.height > 0 && getComputedStyle(el).visibility !== 'hidden') {
      return el
    }
  }
  if (target === 'map') {
    const fallback = document.querySelector<HTMLElement>('[data-current]')
    if (fallback) {
      const rect = fallback.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) return fallback
    }
  }
  return null
}

function measureLayout(
  step: TourStepConfig,
  cardEl: HTMLElement | null,
): { layout: Layout; targetEl: HTMLElement | null } {
  const zoom = pageZoom()
  const vw = viewportWidth(zoom)
  const vh = viewportHeight(zoom)
  const cardW = cardEl?.offsetWidth || Math.min(340, vw - SAFE * 2)
  const cardH = cardEl?.offsetHeight || 210

  const targetEl = step.target ? findVisibleTarget(step) : null
  if (!targetEl || !step.target) {
    return {
      targetEl: null,
      layout: {
        spot: null,
        card: {
          top: clamp((vh - cardH) / 2, SAFE, vh - cardH - SAFE),
          left: clamp((vw - cardW) / 2, SAFE, vw - cardW - SAFE),
          arrow: null,
        },
      },
    }
  }

  const rect = cssRect(targetEl, zoom)
  const isTab = step.target.startsWith('tab-')
  const pad = step.radius === 'pill' ? 8 : isTab && vw < DESKTOP_BREAKPOINT ? 2 : 6
  const leftEdge = clamp(rect.left - pad, 4, vw - 4)
  const topEdge = clamp(rect.top - pad, 4, vh - 4)
  const rightEdge = clamp(rect.right + pad, leftEdge + 16, vw - 4)
  const bottomEdge = clamp(rect.bottom + pad, topEdge + 16, vh - 4)
  const width = rightEdge - leftEdge
  const height = bottomEdge - topEdge
  const radius =
    step.radius === 'pill' ? 999 : step.radius === 'card' ? 22 : vw >= DESKTOP_BREAKPOINT ? 16 : 18

  const spot: Box = { top: topEdge, left: leftEdge, width, height, radius }
  const spotCenterX = leftEdge + width / 2
  const spotCenterY = topEdge + height / 2

  // Desktop left sidebar tabs: place card cleanly to the right of the highlighted nav item.
  if (
    vw >= DESKTOP_BREAKPOINT &&
    isTab &&
    leftEdge < vw * 0.4 &&
    vw - rightEdge - GAP - SAFE >= cardW
  ) {
    const left = clamp(rightEdge + GAP, SAFE, vw - cardW - SAFE)
    const top = clamp(spotCenterY - cardH / 2, SAFE, vh - cardH - SAFE)
    const offset = clamp(spotCenterY - top, ARROW_INSET, Math.max(ARROW_INSET, cardH - ARROW_INSET))
    return {
      targetEl,
      layout: { spot, card: { top, left, arrow: { side: 'left', offset } } },
    }
  }

  const spaceAbove = topEdge - GAP - SAFE
  const spaceBelow = vh - bottomEdge - GAP - SAFE
  const preferBelow =
    (spotCenterY < vh / 2 && spaceBelow >= cardH) ||
    (spaceBelow >= cardH && spaceAbove < cardH) ||
    (spaceAbove < cardH && spaceBelow >= spaceAbove)

  const top = preferBelow
    ? clamp(bottomEdge + GAP, SAFE, vh - cardH - SAFE)
    : clamp(topEdge - GAP - cardH, SAFE, vh - cardH - SAFE)
  const left = clamp(spotCenterX - cardW / 2, SAFE, vw - cardW - SAFE)
  const arrowOffset = clamp(
    spotCenterX - left,
    ARROW_INSET,
    Math.max(ARROW_INSET, cardW - ARROW_INSET),
  )

  return {
    targetEl,
    layout: {
      spot,
      card: {
        top,
        left,
        arrow: { side: preferBelow ? 'top' : 'bottom', offset: arrowOffset },
      },
    },
  }
}

export interface AppTourProps {
  mode?: TourMode
  /** Langkah pasang ke layar utama hanya ikut saat tur diputar ulang dari Pengaturan. */
  withInstall?: boolean
  onClose: () => void
}

export function AppTour({ mode = 'home', withInstall = false, onClose }: AppTourProps) {
  const [stepIndex, setStepIndex] = useState(0)
  const [layout, setLayout] = useState<Layout | null>(null)
  const [installSheetOpen, setInstallSheetOpen] = useState(false)
  const [sheetGuide, setSheetGuide] = useState<InstallGuide>('ios')
  const [installing, setInstalling] = useState(false)
  const {
    mode: installMode,
    installed: appInstalled,
    guide: installGuide,
    install: installApp,
  } = useInstallPrompt()
  const cardRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const bodyId = useId()

  const baseSteps = TOUR_STEPS[mode]
  const baseCopy = t.tour.tabs[mode]
  const startsLearning = mode === 'home' || mode === 'kana'
  // Pertahankan langkah pasang saat prompt berjalan, walau aplikasi sudah tercatat terpasang.
  const showInstallStep = withInstall && (!appInstalled || installing)
  const steps = useMemo(
    () => (showInstallStep ? [...baseSteps, INSTALL_TOUR_STEP] : baseSteps),
    [baseSteps, showInstallStep],
  )
  const isInApp = installGuide === 'inAppIos' || installGuide === 'inApp'
  const installCopy = {
    title: t.tour.installStep.title,
    body: isInApp ? t.tour.installStep.inAppBody : t.tour.installStep.body,
  }
  const copyList = showInstallStep ? [...baseCopy, installCopy] : baseCopy
  const safeIndex = Math.min(stepIndex, steps.length - 1)
  const stepConfig = steps[safeIndex]!
  const stepCopy = copyList[safeIndex]!
  const total = steps.length
  const isLast = safeIndex === total - 1
  const isInstallStep = stepConfig.kind === 'install'

  const next = useCallback(() => {
    if (isLast) onClose()
    else setStepIndex((index) => Math.min(total - 1, index + 1))
  }, [isLast, onClose, total])

  const back = useCallback(() => {
    setStepIndex((index) => Math.max(0, Math.min(index, total - 1) - 1))
  }, [total])

  const handleInstall = useCallback(async () => {
    if (installing) return
    if (installMode !== 'prompt') {
      setSheetGuide(installGuide)
      setInstallSheetOpen(true)
      return
    }
    setInstalling(true)
    try {
      await installApp()
    } finally {
      setInstalling(false)
      onClose()
    }
  }, [installApp, installGuide, installMode, installing, onClose])

  useNativeBack(onClose, !installSheetOpen)

  // Focus card on open so screen readers announce the dialog and Escape / ArrowRight work immediately.
  useEffect(() => {
    if (!installSheetOpen) cardRef.current?.focus({ preventScroll: true })
  }, [installSheetOpen])

  // Keyboard navigation: Escape closes, ArrowRight/Enter advances, ArrowLeft goes back.
  useEffect(() => {
    if (installSheetOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.isComposing || event.keyCode === 229) return
      if (document.querySelector('dialog[open]')) return
      const target = event.target instanceof HTMLElement ? event.target : null
      const inField = Boolean(target?.closest('input, textarea, select, [contenteditable="true"]'))
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      } else if (inField) {
        return
      } else if (event.key === 'Tab' && cardRef.current) {
        const focusable = Array.from(
          cardRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
          ),
        )
        if (focusable.length === 0) return
        const first = focusable[0]!
        const last = focusable[focusable.length - 1]!
        if (
          event.shiftKey &&
          (document.activeElement === first || document.activeElement === cardRef.current)
        ) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        next()
      } else if (event.key === 'ArrowLeft' && safeIndex > 0) {
        event.preventDefault()
        back()
      } else if (event.key === 'Enter' && !target?.closest('button, a')) {
        event.preventDefault()
        next()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [back, installSheetOpen, next, onClose, safeIndex])

  // Bring the active step target into comfortable view, then track resize, scroll, and card size live.
  useLayoutEffect(() => {
    if (installSheetOpen) return
    let frame = 0
    const update = () => {
      frame = 0
      const { layout: measured } = measureLayout(stepConfig, cardRef.current)
      setLayout(measured)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    const scrollIntoSpot = () => {
      const behavior: ScrollBehavior = reducedMotion() ? 'auto' : 'smooth'
      const target = stepConfig.target ? findVisibleTarget(stepConfig) : null
      if (
        stepConfig.target === 'city' ||
        stepConfig.target === 'buku-paw' ||
        stepConfig.target === 'kana-start' ||
        stepConfig.target === 'shop'
      ) {
        if (window.scrollY > 8) window.scrollTo({ top: 0, behavior })
      } else if (stepConfig.target === 'word') {
        target?.scrollIntoView({ block: 'center', behavior })
      } else if (stepConfig.target === 'map' && target) {
        const zoom = pageZoom()
        const vw = viewportWidth(zoom)
        const vh = viewportHeight(zoom)
        const rect = cssRect(target, zoom)
        const topClear = vw >= DESKTOP_BREAKPOINT ? 80 : 156
        const bottomClear = vw >= DESKTOP_BREAKPOINT ? 80 : 120
        if (rect.top < topClear || rect.bottom > vh - bottomClear) {
          const idealTop =
            vw >= DESKTOP_BREAKPOINT ? Math.min(vh * 0.34, 240) : Math.min(vh * 0.3, 185)
          const delta = (rect.top - idealTop) * zoom
          window.scrollTo({ top: Math.max(0, window.scrollY + delta), behavior })
        }
      }
      schedule()
    }

    // Run after AppShell's parent useLayoutEffect (which resets scroll to 0 on route change).
    const scrollFrame = requestAnimationFrame(scrollIntoSpot)
    // Re-measure once smooth scrolling settles.
    const settleA = window.setTimeout(schedule, 220)
    const settleB = window.setTimeout(schedule, 500)

    const target = stepConfig.target ? findVisibleTarget(stepConfig) : null
    const observer = new ResizeObserver(schedule)
    if (cardRef.current) observer.observe(cardRef.current)
    if (target) observer.observe(target)

    window.addEventListener('resize', schedule)
    window.addEventListener('scroll', schedule, { passive: true })

    return () => {
      cancelAnimationFrame(scrollFrame)
      if (frame) cancelAnimationFrame(frame)
      window.clearTimeout(settleA)
      window.clearTimeout(settleB)
      observer.disconnect()
      window.removeEventListener('resize', schedule)
      window.removeEventListener('scroll', schedule)
    }
  }, [installSheetOpen, stepConfig])

  if (installSheetOpen) {
    return (
      <InstallSheet
        open
        guide={sheetGuide}
        onClose={() => {
          setInstallSheetOpen(false)
          onClose()
        }}
      />
    )
  }

  const cardStyle = layout
    ? { top: `${Math.round(layout.card.top)}px`, left: `${Math.round(layout.card.left)}px` }
    : { opacity: 0, pointerEvents: 'none' as const }

  const arrow = layout?.card.arrow

  return createPortal(
    <div className={styles.overlay} data-tour-overlay="" data-overlay-open="">
      {layout?.spot && stepConfig.target ? (
        <div
          className={styles.spotlight}
          data-tour-spotlight={stepConfig.target}
          aria-hidden="true"
          style={{
            top: `${Math.round(layout.spot.top)}px`,
            left: `${Math.round(layout.spot.left)}px`,
            width: `${Math.round(layout.spot.width)}px`,
            height: `${Math.round(layout.spot.height)}px`,
            borderRadius: `${layout.spot.radius}px`,
          }}
        />
      ) : (
        <div className={styles.scrimFallback} aria-hidden="true" />
      )}

      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        tabIndex={-1}
        className={styles.card}
        data-tour-card=""
        data-tour-step={safeIndex + 1}
        data-tour-install={isInstallStep ? '' : undefined}
        style={cardStyle}
      >
        {arrow && (
          <span
            aria-hidden="true"
            className={cx(
              styles.arrow,
              arrow.side === 'top' && styles.arrowTop,
              arrow.side === 'bottom' && styles.arrowBottom,
              arrow.side === 'left' && styles.arrowLeft,
            )}
            style={
              arrow.side === 'left'
                ? { top: `${Math.round(arrow.offset)}px` }
                : { left: `${Math.round(arrow.offset)}px` }
            }
          />
        )}

        {total > 1 && (
          <div className={styles.top}>
            <span className={styles.counter} aria-label={t.tour.stepAria(safeIndex + 1, total)}>
              {t.tour.stepCounter(safeIndex + 1, total)}
            </span>
            <button type="button" className={styles.skip} onClick={onClose}>
              {t.tour.skip}
            </button>
          </div>
        )}

        <div className={styles.content}>
          <div className={styles.head}>
            <div className={styles.mascotWrap} aria-hidden="true">
              <Cat
                key={stepConfig.expression}
                mascot="atum"
                expression={stepConfig.expression}
                size={40}
                label=""
              />
              {isInstallStep && (
                <span className={styles.installChip}>
                  <Icon name="download" size={11} />
                </span>
              )}
            </div>
            <h2 id={titleId} className={styles.title}>
              {stepCopy.title}
            </h2>
          </div>
          <p id={bodyId} className={styles.body}>
            {stepCopy.body}
          </p>
        </div>

        {isInstallStep ? (
          <div className={styles.actionsInstall}>
            <Button
              block
              variant="primary"
              loading={installing}
              icon={<Icon name="download" size={17} />}
              className={styles.actionBtn}
              onClick={() => void handleInstall()}
            >
              {installMode === 'prompt'
                ? t.tour.installStep.action
                : t.tour.installStep.guideAction}
            </Button>
            <div className={styles.installSubActions}>
              <Button
                variant="ghost"
                className={cx(styles.actionBtn, styles.backBtn)}
                onClick={back}
              >
                {t.tour.back}
              </Button>
              <Button variant="ghost" className={styles.actionBtn} onClick={onClose}>
                {t.tour.finish}
              </Button>
            </div>
          </div>
        ) : (
          <div className={styles.actions}>
            {safeIndex > 0 && (
              <Button
                variant="ghost"
                className={cx(styles.actionBtn, styles.backBtn)}
                onClick={back}
              >
                {t.tour.back}
              </Button>
            )}
            <Button variant="primary" className={styles.actionBtn} onClick={next}>
              {isLast ? (startsLearning ? t.tour.finish : t.tour.done) : t.tour.next}
            </Button>
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}

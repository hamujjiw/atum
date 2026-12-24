import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import page from '@/components/app/Page.module.css'
import { CostumeReward } from '@/components/app/CostumeReward'
import { ShareProgressSheet } from '@/components/app/ShareProgressSheet'
import { eventCopy, lowerFirst } from '@/components/app/eventCopy'
import { KobanAmount, KobanIcon } from '@/components/app/KobanIcon'
import { Segmented } from '@/components/app/Segmented'
import { BottomSheet, Button, Cat, Icon, IconButton } from '@/components/ui'
import { HAS_COSTUME_25D } from '@/components/ui/costumes25d/registry'
import {
  CATALOG,
  catalogEntry,
  CLOSET_VERSION,
  inShop,
  kobanToday,
  priceOf,
  TIER_ORDER,
  type ItemTier,
} from '@/domain/closet'
import { localDate } from '@/domain/dates'
import { SETS, type SetId } from '@/domain/costume'
import { eventProgress, isEventRewardSet, visibleEventSets } from '@/domain/seasonalEvent'
import { useDailyCap } from '@/hooks/useAccess'
import { useCloset, useKoban } from '@/hooks/useCloset'
import { useCourseView } from '@/hooks/useCourseView'
import { useEventPaused } from '@/hooks/useEventPaused'
import { useEventSheet } from '@/hooks/useEventSheet'
import { useCatLook, useCatName } from '@/hooks/useMascot'
import { cx } from '@/lib/cx'
import { progressService } from '@/services'
import { t } from '@/strings'
import styles from './Wardrobe.module.css'

type Tab = 'mine' | 'shop' | 'event'

const STAGE_YAW_STEP = 9
const STAGE_YAW_MAX = 18

function Tile({
  wear,
  name,
  label,
  active,
  locked,
  onClick,
  sub,
  price,
  tier,
  afford = true,
}: {
  wear: SetId | null
  name: string
  label: string
  active: boolean
  locked?: boolean
  onClick?: () => void
  sub?: string
  price?: string
  tier?: ItemTier
  afford?: boolean
}) {
  const showChip = tier && tier !== 'biasa'
  const cornerIcon =
    tier === 'legendaris'
      ? 'flame'
      : tier === 'eksklusif'
        ? 'crown'
        : tier === 'langka'
          ? 'star'
          : null
  const inner = (
    <>
      {cornerIcon && (
        <span className={cx(styles.emblem, styles[`emblem_${tier}`])} aria-hidden="true">
          <Icon name={cornerIcon} size={13} strokeWidth={2.8} />
        </span>
      )}
      {active && !locked && (
        <span className={styles.check} aria-hidden="true">
          <Icon name="check" size={16} strokeWidth={3} />
        </span>
      )}
      {locked && (
        <span className={styles.lock} aria-hidden="true">
          <Icon name="lock" size={16} strokeWidth={3} />
        </span>
      )}
      <Cat
        wear={wear}
        animated={false}
        size={92}
        label=""
        className={cx(styles.catBox, styles.tileCat)}
      />
      <span className={styles.name}>{name}</span>
      {sub && <span className={styles.sub}>{sub}</span>}
      {(price || showChip) && (
        <span className={styles.priceBox}>
          {price && (
            <span className={cx(styles.price, !afford && styles.priceOff)}>
              <KobanIcon size={14} />
              {price}
            </span>
          )}
          {showChip && <TierChip tier={tier} />}
        </span>
      )}
    </>
  )
  return (
    <button
      type="button"
      className={cx(
        styles.tile,
        tier && styles[`card_${tier}`],
        locked && styles.locked,
        active && styles.worn,
      )}
      aria-pressed={active}
      aria-label={label}
      onClick={onClick}
    >
      {inner}
    </button>
  )
}

function TierChip({ tier }: { tier: ItemTier }) {
  return (
    <span className={cx(styles.tier, styles[tier])}>
      {tier === 'legendaris' && <Icon name="flame" size={11} strokeWidth={2.8} />}
      {tier === 'eksklusif' && <Icon name="crown" size={11} strokeWidth={2.8} />}
      {tier === 'langka' && <Icon name="star" size={11} strokeWidth={3} />}
      {t.wardrobe.tier[tier]}
    </span>
  )
}

export function Wardrobe() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const closet = useCloset()
  const look = useCatLook()
  const catName = useCatName()
  const worn = closet.wear ?? null
  const koban = useKoban()
  const [dateNow] = useState(() => localDate(Date.now()))
  const daily = kobanToday(closet, dateNow)
  const dailyCap = useDailyCap()
  const view = useCourseView()
  const cities = useMemo(
    () => view.cities.filter((city) => city.unlocked).map((city) => city.meta.id),
    [view],
  )
  const cityNames = useMemo(
    () => Object.fromEntries(view.cities.map((city) => [city.meta.id, city.meta.name])),
    [view],
  )
  const lockLabelOf = (cityId?: string) =>
    cityId && cityNames[cityId] ? t.wardrobe.unlockInCity(cityNames[cityId]) : t.wardrobe.cityLocked
  const owned = closet.owned
  const eventCtx = useEventSheet()
  const eventPaused = useEventPaused()
  const eventToday = eventCtx?.today ?? dateNow
  const evProgress = eventCtx?.progress ?? eventProgress(closet, eventToday, eventPaused)
  const evCopy = eventCopy(evProgress?.event)
  const paramTab = params.get('tab')
  const tab: Tab = paramTab === 'toko' ? 'shop' : paramTab === 'event' ? 'event' : 'mine'
  const [prevParamTab, setPrevParamTab] = useState(paramTab)
  const [preview, setPreview] = useState<SetId | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [buying, setBuying] = useState(false)
  const buyingRef = useRef(false)
  const [reward, setReward] = useState<SetId | null>(null)
  const [cheering, setCheering] = useState(false)
  const [failed, setFailed] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)

  if (paramTab !== prevParamTab) {
    setPrevParamTab(paramTab)
    setPreview(null)
    setConfirming(false)
    setFailed(false)
  }

  // Membuka Toko menghapus titik merah di ikon Toko.
  useEffect(() => {
    if (tab === 'shop') void progressService.markShopSeen()
  }, [tab])
  useEffect(() => {
    if (!cheering) return
    const timer = window.setTimeout(() => setCheering(false), 2400)
    return () => window.clearTimeout(timer)
  }, [cheering])

  // Urutan tetap (waktu dapat), tidak berubah saat set dipakai, supaya petak dan gulir tidak meloncat.
  const mine = SETS.filter((id) => owned[id]).sort((a, b) => owned[a]!.at - owned[b]!.at)
  const shop = useMemo(
    () =>
      CATALOG.filter((entry) => entry.available && entry.tier !== 'eksklusif').sort(
        (a, b) =>
          TIER_ORDER[a.tier] - TIER_ORDER[b.tier] ||
          Number(Boolean(a.city)) - Number(Boolean(b.city)),
      ),
    [],
  )

  const eventSets = useMemo(
    () => visibleEventSets(closet, eventToday, eventPaused),
    [closet, eventToday, eventPaused],
  )
  const selected = preview ? CATALOG.find((entry) => entry.id === preview) : undefined
  const selectedLocked = Boolean(selected && !owned[selected.id] && !inShop(selected, cities))
  const price = selected ? priceOf(selected) : 0
  const canAfford = koban >= price
  const trying = (tab === 'shop' || tab === 'event') && preview !== null
  const stagedWear = trying ? preview : worn
  const stagedEntry = stagedWear ? catalogEntry(stagedWear) : undefined
  const stagedTier = stagedEntry?.tier ?? 'biasa'
  const stagedName = stagedWear ? t.sets[stagedWear].name : t.wardrobe.nothing
  const canInteractStage =
    look?.coat !== 'panjang' && (stagedWear === null || HAS_COSTUME_25D.has(stagedWear))
  const [stageYaw, setStageYaw] = useState<number | undefined>(undefined)
  const [petSignal, setPetSignal] = useState(0)
  const [petting, setPetting] = useState(false)
  const stagedKey = `${canInteractStage}:${stagedWear ?? ''}`
  const [prevStagedKey, setPrevStagedKey] = useState(stagedKey)
  if (stagedKey !== prevStagedKey) {
    setPrevStagedKey(stagedKey)
    setStageYaw(undefined)
    setPetting(false)
  }
  useEffect(() => {
    if (petSignal === 0) return
    const timer = window.setTimeout(() => setPetting(false), 1150)
    return () => window.clearTimeout(timer)
  }, [petSignal])
  const stepStageYaw = (delta: number) => {
    setStageYaw((current) => {
      const next = Math.max(-STAGE_YAW_MAX, Math.min(STAGE_YAW_MAX, (current ?? 0) + delta))
      return next === 0 ? undefined : next
    })
  }
  const handleStageKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      stepStageYaw(-STAGE_YAW_STEP)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      stepStageYaw(STAGE_YAW_STEP)
    } else if (event.key === 'Home' || event.key === 'Escape') {
      event.preventDefault()
      setStageYaw(undefined)
    }
  }
  // Pengguna lama (yang punya koban lama) membaca kartu ini sekali setelah ekonomi koban baru dipasang.
  const showNotice = closet.migrated === CLOSET_VERSION && !closet.seen && closet.legacy > 0

  const pick = (next: Tab) => {
    setPreview(null)
    setConfirming(false)
    setFailed(false)
    const nextParam = next === 'shop' ? 'toko' : next === 'event' ? 'event' : null
    if (nextParam !== paramTab) {
      const updated = new URLSearchParams(params)
      if (nextParam) updated.set('tab', nextParam)
      else updated.delete('tab')
      setParams(updated, { replace: true })
    }
  }

  const buy = async () => {
    if (!preview || buyingRef.current || selectedLocked) return
    buyingRef.current = true
    setBuying(true)
    const item = preview
    try {
      const result = await progressService.buyItem(item)
      setConfirming(false)
      if (result.ok) {
        setFailed(false)
        setReward(item)
        setCheering(true)
        setPreview(null)
      } else setFailed(true)
    } catch {
      setConfirming(false)
      setFailed(true)
    } finally {
      buyingRef.current = false
      setBuying(false)
    }
  }

  return (
    <div className={styles.screen}>
      <header className={page.topBar}>
        <IconButton
          icon="chevronLeft"
          label={t.wardrobe.back}
          onClick={() => navigate('/profil')}
        />
        <h1 className={page.topTitle}>{t.wardrobe.title}</h1>
        <IconButton icon="share" label={t.share.openAria} onClick={() => setShareOpen(true)} />
      </header>
      <main className={cx(styles.body, trying && styles.withTray)}>
        <div className={styles.shell}>
          <div className={styles.layout}>
            <section
              className={cx(
                styles.preview,
                stagedTier === 'biasa' && 'mizutama',
                stagedEntry?.tier === 'legendaris' && styles.preview_legendaris,
              )}
              data-tier={stagedTier}
            >
              <span className={styles.balance} aria-label={t.wardrobe.balance(koban)}>
                <KobanAmount size={16}>{t.koban.amount(koban)}</KobanAmount>
              </span>
              <span className={styles.daily}>{t.koban.dailyRow(daily, dailyCap)}</span>
              <div
                className={styles.stageFrame}
                onPointerUp={() => {
                  if (stageYaw !== undefined) setStageYaw(undefined)
                }}
                onPointerCancel={() => {
                  if (stageYaw !== undefined) setStageYaw(undefined)
                }}
              >
                <Cat
                  wear={stagedWear}
                  mood={cheering ? 'cheer' : 'idle'}
                  expression={canInteractStage && petting && !cheering ? 'happy' : undefined}
                  size="100%"
                  interactive={canInteractStage}
                  yawDeg={canInteractStage ? stageYaw : undefined}
                  petSignal={canInteractStage ? petSignal : undefined}
                  label={stagedName}
                  className={styles.stageCat}
                />
              </div>
              <div className={styles.stageHintWrap}>
                <span
                  className={cx(styles.stageHint, !canInteractStage && styles.stageHintHidden)}
                  aria-hidden={!canInteractStage || undefined}
                >
                  {t.wardrobe.stageHint}
                </span>
                {canInteractStage && (
                  <div
                    className={styles.stageControls}
                    role="group"
                    aria-label={t.wardrobe.stageControls}
                    onKeyDown={handleStageKeyDown}
                  >
                    <button
                      type="button"
                      className={styles.stageControlBtn}
                      aria-label={t.wardrobe.turnLeft}
                      onClick={() => stepStageYaw(-STAGE_YAW_STEP)}
                    >
                      <Icon name="chevronLeft" size={16} strokeWidth={2.6} />
                    </button>
                    <button
                      type="button"
                      className={styles.stageControlBtn}
                      aria-label={t.welcome.pet(catName)}
                      onClick={() => {
                        setPetting(true)
                        setPetSignal((count) => count + 1)
                      }}
                    >
                      {t.wardrobe.pet}
                    </button>
                    <button
                      type="button"
                      className={styles.stageControlBtn}
                      aria-label={t.wardrobe.turnRight}
                      onClick={() => stepStageYaw(STAGE_YAW_STEP)}
                    >
                      <Icon name="chevronRight" size={16} strokeWidth={2.6} />
                    </button>
                  </div>
                )}
                <span className="sr-only" aria-live="polite">
                  {canInteractStage && petting ? t.wardrobe.petted(catName) : ''}
                </span>
              </div>
              <div className={styles.previewRow}>
                <span className={styles.chip}>
                  {trying
                    ? t.wardrobe.trying(stagedName)
                    : worn
                      ? t.wardrobe.worn(stagedName)
                      : t.wardrobe.nothing}
                </span>
                {stagedEntry && <TierChip tier={stagedEntry.tier} />}
              </div>
            </section>
            <div className={styles.side}>
              {showNotice && (
                <div className={styles.notice} role="status">
                  <p>{t.koban.migrateNotice}</p>
                  <Button
                    variant="secondary"
                    onClick={() => void progressService.dismissClosetNotice()}
                  >
                    {t.wardrobe.noticeOk}
                  </Button>
                </div>
              )}
              <Segmented<Tab>
                label={t.wardrobe.tabs}
                value={tab}
                options={[
                  { value: 'mine', label: t.wardrobe.mine },
                  { value: 'shop', label: t.wardrobe.shop },
                  { value: 'event', label: evCopy.wardrobeTab },
                ]}
                onChange={pick}
              />
              {tab === 'mine' ? (
                <>
                  <div className={styles.grid}>
                    <Tile
                      wear={null}
                      name={t.wardrobe.none}
                      label={t.wardrobe.takeOff}
                      active={!worn}
                      onClick={() => void progressService.setWear(null)}
                    />
                    {mine.map((id) => {
                      const name = t.sets[id].name
                      const on = worn === id
                      const from = owned[id]?.from
                      const tier = catalogEntry(id)?.tier ?? 'biasa'
                      const giftLabel =
                        from === 'placement'
                          ? t.wardrobe.placement
                          : from === 'achievement'
                            ? isEventRewardSet(id)
                              ? t.wardrobe.eventGift
                              : t.wardrobe.kanaMastery
                            : undefined
                      return (
                        <Tile
                          key={id}
                          wear={id}
                          name={name}
                          label={on ? t.wardrobe.wearing(name) : t.wardrobe.wear(name)}
                          active={on}
                          tier={tier}
                          sub={giftLabel}
                          onClick={() => void progressService.setWear(on ? null : id)}
                        />
                      )
                    })}
                  </div>
                  {mine.length === 0 && (
                    <div className={styles.empty}>
                      <p>{t.wardrobe.empty}</p>
                    </div>
                  )}
                </>
              ) : tab === 'shop' ? (
                <div className={styles.grid}>
                  {shop.map((entry) => {
                    const id = entry.id
                    const name = t.sets[id].name
                    const have = Boolean(owned[id])
                    if (!inShop(entry, cities) && !have) {
                      const lockText = lockLabelOf(entry.city)
                      const entryPrice = priceOf(entry)
                      const priceText = t.koban.amount(entryPrice)
                      return (
                        <Tile
                          key={id}
                          wear={id}
                          name={name}
                          label={
                            preview === id
                              ? `${t.wardrobe.previewing(name)}, ${lockText}, ${priceText}`
                              : `${name}, ${lockText}, ${priceText}`
                          }
                          active={preview === id}
                          locked
                          tier={entry.tier}
                          price={String(entryPrice)}
                          afford={false}
                          sub={lockText}
                          onClick={() => {
                            setFailed(false)
                            setPreview(preview === id ? null : id)
                          }}
                        />
                      )
                    }
                    return (
                      <Tile
                        key={id}
                        wear={id}
                        name={name}
                        label={
                          preview === id ? t.wardrobe.previewing(name) : t.wardrobe.preview(name)
                        }
                        active={preview === id}
                        price={have ? undefined : String(priceOf(entry))}
                        tier={entry.tier}
                        afford={koban >= priceOf(entry)}
                        sub={have ? t.wardrobe.owned : undefined}
                        onClick={() => {
                          setFailed(false)
                          setPreview(preview === id ? null : id)
                        }}
                      />
                    )
                  })}
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    className={styles.eventStrip}
                    data-wardrobe-event-strip
                    onClick={() => void navigate('/event', { state: { fromApp: true } })}
                  >
                    <span className={styles.eventStripRow}>
                      <span className={styles.eventStripTitle}>
                        {evProgress ? evCopy.wardrobeStripTitle : evCopy.wardrobeStripEmpty}
                      </span>
                      <span className={styles.eventStripMeta}>
                        {evProgress
                          ? evProgress.unlocked
                            ? `${evProgress.points}/${evProgress.target}, ${lowerFirst(evCopy.unlockedShort)}`
                            : `${evProgress.points}/${evProgress.target}, ${evCopy.untilShort}`
                          : evCopy.wardrobeStripEmptyMeta}
                      </span>
                      <span className={styles.eventStripGo}>
                        {evCopy.wardrobeStripAction}
                        <Icon name="chevronRight" size={14} />
                      </span>
                    </span>
                    {evProgress && (
                      <span className={styles.eventStripTrack} aria-hidden="true">
                        <span
                          className={styles.eventStripFill}
                          style={{
                            width: `${Math.round(
                              Math.max(
                                0,
                                Math.min(1, evProgress.points / Math.max(1, evProgress.target)),
                              ) * 100,
                            )}%`,
                          }}
                        />
                      </span>
                    )}
                  </button>
                  {eventSets.length > 0 ? (
                    <div className={styles.grid} data-wardrobe-event-grid>
                      {eventSets.map((id) => {
                        const name = t.sets[id].name
                        const have = Boolean(owned[id])
                        const activeReward = evProgress && evProgress.event.rewardSet === id
                        const sub = have
                          ? worn === id
                            ? t.wardrobe.inUse
                            : t.wardrobe.owned
                          : activeReward
                            ? evCopy.wardrobeActiveTileSub(evProgress.points, evProgress.target)
                            : t.wardrobe.eventGift
                        return (
                          <Tile
                            key={id}
                            wear={id}
                            name={name}
                            label={
                              preview === id
                                ? t.wardrobe.previewing(name)
                                : t.wardrobe.preview(name)
                            }
                            active={preview === id}
                            tier={catalogEntry(id)?.tier ?? 'eksklusif'}
                            sub={sub}
                            onClick={() => {
                              setFailed(false)
                              setPreview(preview === id ? null : id)
                            }}
                          />
                        )
                      })}
                    </div>
                  ) : (
                    <div className={styles.empty}>
                      <p>{evCopy.wardrobeEmptyCollection}</p>
                      <Button
                        variant="secondary"
                        onClick={() => void navigate('/event', { state: { fromApp: true } })}
                      >
                        {evCopy.wardrobeToEvent}
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
        {failed && (
          <p className={styles.failed} role="alert">
            {t.wardrobe.failed}
          </p>
        )}
      </main>
      {tab === 'event' && preview && (
        <footer className={styles.bar}>
          <div className={styles.barRow}>
            <Cat wear={preview} size={44} animated={false} label="" />
            <div className={styles.barText}>
              <span className={styles.barName}>{t.sets[preview].name}</span>
              <span className={styles.barPrice}>
                {owned[preview]
                  ? t.wardrobe.owned
                  : evProgress && evProgress.event.rewardSet === preview
                    ? evCopy.wardrobeBarProgress(evProgress.points, evProgress.target, evCopy.until)
                    : t.wardrobe.eventGift}
              </span>
            </div>
            {owned[preview] ? (
              <Button
                className={styles.barButton}
                aria-label={t.wardrobe.wear(t.sets[preview].name)}
                disabled={worn === preview}
                onClick={() => void progressService.setWear(preview)}
              >
                {worn === preview ? t.wardrobe.inUse : t.wardrobe.wearAction}
              </Button>
            ) : (
              <Button
                className={styles.barButton}
                onClick={() => void navigate('/event', { state: { fromApp: true } })}
              >
                {evCopy.wardrobeToEvent}
              </Button>
            )}
          </div>
        </footer>
      )}
      {tab === 'shop' && preview && (selected || owned[preview]) && (
        <footer className={styles.bar}>
          <div className={styles.barRow}>
            <Cat wear={preview} size={44} animated={false} label="" />
            <div className={styles.barText}>
              <span className={styles.barName}>{t.sets[preview].name}</span>
              <span className={styles.barPrice}>
                {owned[preview] ? (
                  t.wardrobe.owned
                ) : selectedLocked ? (
                  lockLabelOf(selected?.city)
                ) : !canAfford ? (
                  t.wardrobe.short(price - koban)
                ) : (
                  <KobanAmount size={14}>{price}</KobanAmount>
                )}
              </span>
            </div>
            {selected && !owned[preview] ? (
              <Button
                className={styles.barButton}
                disabled={selectedLocked || !canAfford}
                aria-label={
                  selectedLocked
                    ? `${t.sets[preview].name}, ${lockLabelOf(selected.city)}, ${t.koban.amount(price)}`
                    : `${t.wardrobe.buyAction} ${t.sets[preview].name}, ${t.koban.amount(price)}`
                }
                onClick={() => {
                  setFailed(false)
                  setConfirming(true)
                }}
              >
                {t.wardrobe.buyAction}
              </Button>
            ) : (
              <Button
                className={styles.barButton}
                aria-label={t.wardrobe.wear(t.sets[preview].name)}
                disabled={worn === preview}
                onClick={() => void progressService.setWear(preview)}
              >
                {worn === preview ? t.wardrobe.inUse : t.wardrobe.wearAction}
              </Button>
            )}
          </div>
        </footer>
      )}
      <BottomSheet
        open={
          confirming &&
          tab === 'shop' &&
          Boolean(selected) &&
          !selectedLocked &&
          !owned[preview!] &&
          canAfford
        }
        onClose={() => setConfirming(false)}
        title={preview ? t.wardrobe.confirmTitle(t.sets[preview].name) : ''}
        footer={
          <div className={styles.confirmActions}>
            <Button block loading={buying} onClick={() => void buy()}>
              {t.wardrobe.confirmBuy}
            </Button>
            <Button block variant="ghost" onClick={() => setConfirming(false)}>
              {t.wardrobe.cancel}
            </Button>
          </div>
        }
      >
        {preview && (
          <div className={styles.confirm}>
            <Cat wear={preview} animated={false} size={120} label="" />
            {selected && <TierChip tier={selected.tier} />}
            <p>{t.wardrobe.confirmPrice(price)}</p>
            <p className={styles.sub}>{t.wardrobe.confirmAfter(koban - price)}</p>
          </div>
        )}
      </BottomSheet>
      <CostumeReward
        item={reward}
        onClose={() => setReward(null)}
        onWear={(id) => {
          void progressService.setWear(id)
          setReward(null)
        }}
      />
      <ShareProgressSheet variant="costume" open={shareOpen} onClose={() => setShareOpen(false)} />
    </div>
  )
}

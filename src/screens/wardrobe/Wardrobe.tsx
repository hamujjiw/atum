import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import page from '@/components/app/Page.module.css'
import { CostumeReward } from '@/components/app/CostumeReward'
import { KobanAmount, KobanIcon } from '@/components/app/KobanIcon'
import { Segmented } from '@/components/app/Segmented'
import { BottomSheet, Button, Cat, Icon, IconButton } from '@/components/ui'
import { CATALOG, catalogEntry, CLOSET_VERSION, inShop, priceOf, soloWear } from '@/domain/closet'
import { ITEMS, SLOTS, type ItemId, type Slot, type Wear } from '@/domain/costume'
import { useCloset, useKoban } from '@/hooks/useCloset'
import { useCourseView } from '@/hooks/useCourseView'
import { useWear } from '@/hooks/useMascot'
import { cx } from '@/lib/cx'
import { progressService } from '@/services'
import { t } from '@/strings'
import styles from './Wardrobe.module.css'

type Tab = 'mine' | 'shop'
const NO_WEAR: Wear = {}

/** Kucing memakai barang yang sedang dipakai, dengan `id` menggantikan barang di tempatnya (atau melepasnya). */
const withItem = (worn: Wear, slot: Slot, id: ItemId | null): Wear => {
  const next = { ...worn }
  if (id) next[slot] = id
  else delete next[slot]
  return next
}

function Tile({
  wear,
  name,
  label,
  active,
  owned,
  price,
  rare,
  onClick,
  sub,
}: {
  wear: Wear
  name: string
  label: string
  active: boolean
  owned?: boolean
  price?: number
  rare?: boolean
  onClick: () => void
  sub?: string
}) {
  return (
    <button
      type="button"
      className={cx(styles.tile, active && styles.worn, !active && rare && styles.rare)}
      aria-pressed={active}
      aria-label={label}
      onClick={onClick}
    >
      {(active || owned) && (
        <span className={styles.check} aria-hidden="true">
          <Icon name="check" size={16} strokeWidth={3} />
        </span>
      )}
      <Cat wear={wear} animated={false} size={92} label="" />
      <span className={styles.name}>{name}</span>
      {sub && <span className={styles.sub}>{sub}</span>}
      {price !== undefined && (
        <span className={styles.price}>
          <KobanIcon size={14} />
          {price}
        </span>
      )}
    </button>
  )
}

export function Wardrobe() {
  const navigate = useNavigate()
  const worn = useWear() ?? NO_WEAR
  const closet = useCloset()
  const koban = useKoban()
  const view = useCourseView()
  const cities = useMemo(
    () => view.cities.filter((city) => city.unlocked).map((city) => city.meta.id),
    [view],
  )
  const owned = closet.owned
  const [tab, setTab] = useState<Tab>('mine')
  const [slot, setSlot] = useState<Slot>('head')
  const [preview, setPreview] = useState<ItemId | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [reward, setReward] = useState<ItemId | null>(null)
  const [failed, setFailed] = useState(false)

  const mine = ITEMS.filter((id) => owned[id] && catalogEntry(id)?.slot === slot)
  const anyOwned = ITEMS.some((id) => owned[id])
  const shop = useMemo(() => {
    const list = CATALOG.filter((entry) => inShop(entry, cities) && entry.slot === slot)
    const has = (id: string) => (owned[id as ItemId] ? 1 : 0)
    return [...list].sort((a, b) => has(a.id) - has(b.id))
  }, [cities, slot, owned])

  const selected = preview ? catalogEntry(preview) : undefined
  const price = selected ? priceOf(selected) : 0
  const canAfford = koban >= price
  const stagedWear =
    tab === 'shop' && preview && selected ? withItem(worn, selected.slot, preview) : worn
  const stagedNames = SLOTS.flatMap((place) => {
    const id = stagedWear[place]
    return id ? [t.items[id].name] : []
  })
  const stagedName = stagedNames.length > 0 ? stagedNames.join(', ') : t.wardrobe.nothing
  const showNotice =
    closet.migrated === CLOSET_VERSION && !closet.seen && (anyOwned || closet.bonus > 0)

  const pick = (next: Tab) => {
    setTab(next)
    setPreview(null)
  }

  const buy = async () => {
    if (!preview) return
    const result = await progressService.buyItem(preview)
    setConfirming(false)
    if (result.ok) {
      setFailed(false)
      setReward(preview)
      setPreview(null)
    } else setFailed(true)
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
        <span aria-hidden="true" />
      </header>
      <main className={styles.body}>
        <div className={styles.shell}>
          <div className={styles.layout}>
            <section className={cx(styles.preview, 'mizutama')}>
              <span className={styles.balance} aria-label={t.wardrobe.balance(koban)}>
                <KobanAmount size={16}>{t.koban.amount(koban)}</KobanAmount>
              </span>
              <Cat wear={stagedWear} size={170} label={stagedName} />
              <div className={styles.previewRow}>
                <span className={styles.chip}>
                  {stagedNames.length > 0 ? t.wardrobe.worn(stagedName) : t.wardrobe.nothing}
                </span>
              </div>
            </section>
            <div className={styles.side}>
              {showNotice && (
                <div className={styles.notice} role="status">
                  <p>
                    {closet.bonus > 0 ? t.wardrobe.notice(closet.bonus) : t.wardrobe.noticeNone}
                  </p>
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
                ]}
                onChange={pick}
              />
              <div className={styles.chips} role="group" aria-label={t.wardrobe.slots}>
                {SLOTS.map((id) => (
                  <button
                    key={id}
                    type="button"
                    className={cx(styles.filter, slot === id && styles.filterOn)}
                    aria-pressed={slot === id}
                    onClick={() => setSlot(id)}
                  >
                    {t.wardrobe.slot[id]}
                  </button>
                ))}
              </div>
              {tab === 'mine' ? (
                mine.length === 0 ? (
                  <div className={styles.empty}>
                    <p>{t.wardrobe.empty}</p>
                    <Button variant="secondary" onClick={() => pick('shop')}>
                      {t.wardrobe.emptyShop}
                    </Button>
                  </div>
                ) : (
                  <>
                    <p className={styles.intro}>{t.wardrobe.intro}</p>
                    <div className={styles.grid}>
                      <Tile
                        wear={withItem(worn, slot, null)}
                        name={t.wardrobe.none}
                        label={t.wardrobe.takeOff(t.wardrobe.slot[slot])}
                        active={!worn[slot]}
                        onClick={() => void progressService.setWear(slot, null)}
                      />
                      {mine.map((id) => {
                        const name = t.items[id].name
                        const on = worn[slot] === id
                        return (
                          <Tile
                            key={id}
                            wear={withItem(worn, slot, id)}
                            name={name}
                            label={on ? t.wardrobe.wearing(name) : t.wardrobe.wear(name)}
                            active={on}
                            rare={owned[id]?.from === 'placement'}
                            sub={
                              on
                                ? t.wardrobe.inUse
                                : owned[id]?.from === 'placement'
                                  ? t.wardrobe.placement
                                  : undefined
                            }
                            onClick={() => void progressService.setWear(slot, on ? null : id)}
                          />
                        )
                      })}
                    </div>
                  </>
                )
              ) : (
                <div className={styles.grid}>
                  {shop.map((entry) => {
                    const id = entry.id
                    const name = t.items[id].name
                    const have = Boolean(owned[id])
                    return (
                      <Tile
                        key={id}
                        wear={withItem(worn, entry.slot, id)}
                        name={name}
                        label={
                          preview === id ? t.wardrobe.previewing(name) : t.wardrobe.preview(name)
                        }
                        active={preview === id}
                        owned={have}
                        price={have ? undefined : priceOf(entry)}
                        sub={have ? t.wardrobe.owned : undefined}
                        onClick={() => setPreview(preview === id ? null : id)}
                      />
                    )
                  })}
                </div>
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
      {tab === 'shop' && (
        <footer className={styles.bar}>
          {preview && selected && !owned[preview] ? (
            <Button block disabled={!canAfford} onClick={() => setConfirming(true)}>
              {canAfford ? t.wardrobe.buy(price) : t.wardrobe.short(price - koban)}
            </Button>
          ) : (
            <p className={styles.pick}>{t.wardrobe.pick}</p>
          )}
        </footer>
      )}
      <BottomSheet
        open={confirming && preview !== null}
        onClose={() => setConfirming(false)}
        title={preview ? t.wardrobe.confirmTitle(t.items[preview].name) : ''}
        footer={
          <div className={styles.confirmActions}>
            <Button block onClick={() => void buy()}>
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
            <Cat wear={soloWear(preview)} animated={false} size={120} label="" />
            <p>{t.wardrobe.confirmPrice(price)}</p>
            <p className={styles.sub}>{t.wardrobe.confirmAfter(koban - price)}</p>
          </div>
        )}
      </BottomSheet>
      <CostumeReward
        item={reward}
        onClose={() => setReward(null)}
        onWear={(id) => {
          const place = catalogEntry(id)?.slot
          if (place) void progressService.setWear(place, id)
          setReward(null)
        }}
      />
    </div>
  )
}

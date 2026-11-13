import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { CostumeReward } from '@/components/app/CostumeReward'
import { KobanAmount, KobanIcon } from '@/components/app/KobanIcon'
import { Segmented } from '@/components/app/Segmented'
import { BottomSheet, Button, Cat, Icon, IconButton } from '@/components/ui'
import { CATALOG, catalogEntry, inShop, priceOf, type CostumeCategory } from '@/domain/closet'
import { COSTUMES, type CostumeId } from '@/domain/costume'
import { useCloset, useKoban } from '@/hooks/useCloset'
import { useCourseView } from '@/hooks/useCourseView'
import { useCostume } from '@/hooks/useMascot'
import { cx } from '@/lib/cx'
import { progressService } from '@/services'
import { t } from '@/strings'
import styles from './Wardrobe.module.css'

type Tab = 'mine' | 'shop'
type Filter = 'semua' | CostumeCategory

const FILTERS: Filter[] = ['semua', 'hewan', 'makanan', 'profesi', 'musim', 'spesial']

function Tile({
  costume,
  label,
  active,
  owned,
  price,
  rare,
  onClick,
  sub,
}: {
  costume: CostumeId | null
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
      {costume ? (
        <Cat costume={costume} animated={false} size={92} label="" />
      ) : (
        <Cat animated={false} size={92} label="" />
      )}
      <span className={styles.name}>{costume ? t.costumes[costume].name : t.wardrobe.none}</span>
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
  const worn = useCostume()
  const closet = useCloset()
  const koban = useKoban()
  const view = useCourseView()
  const cities = useMemo(
    () => view.cities.filter((city) => city.unlocked).map((city) => city.meta.id),
    [view],
  )
  const owned = closet.owned
  const [tab, setTab] = useState<Tab>('mine')
  const [filter, setFilter] = useState<Filter>('semua')
  const [preview, setPreview] = useState<CostumeId | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [reward, setReward] = useState<CostumeId | null>(null)
  const [failed, setFailed] = useState(false)

  const mine = COSTUMES.filter((id) => owned[id])
  const shop = useMemo(() => {
    const list = CATALOG.filter((entry) => inShop(entry, cities)).filter(
      (entry) => filter === 'semua' || entry.category === filter,
    )
    const has = (id: string) => (owned[id as CostumeId] ? 1 : 0)
    return [...list].sort((a, b) => has(a.id) - has(b.id))
  }, [cities, filter, owned])

  const selected = preview ? catalogEntry(preview) : undefined
  const price = selected ? priceOf(selected) : 0
  const canAfford = koban >= price
  const staged = tab === 'shop' && preview ? preview : worn
  const stagedName = staged ? t.costumes[staged].name : t.wardrobe.none
  const showNotice = closet.migrated === 1 && !closet.seen && (mine.length > 0 || closet.bonus > 0)

  const pick = (next: Tab) => {
    setTab(next)
    setPreview(null)
  }

  const buy = async () => {
    if (!preview) return
    const result = await progressService.buyCostume(preview)
    setConfirming(false)
    if (result.ok) {
      setFailed(false)
      setReward(preview)
      setPreview(null)
    } else setFailed(true)
  }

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
        <div className={styles.shell}>
          <div className={styles.layout}>
            <section className={cx(styles.preview, 'mizutama')}>
              <span className={styles.balance} aria-label={t.wardrobe.balance(koban)}>
                <KobanAmount size={16}>{t.koban.amount(koban)}</KobanAmount>
              </span>
              <Cat costume={staged} size={170} label={stagedName} />
              <div className={styles.previewRow}>
                <span className={styles.chip}>
                  {staged ? t.wardrobe.worn(stagedName) : t.wardrobe.none}
                </span>
                {tab === 'mine' && worn && (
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
                        costume={null}
                        label={t.wardrobe.takeOff}
                        active={worn === null}
                        onClick={() => void progressService.setCostume(null)}
                      />
                      {mine.map((id) => {
                        const name = t.costumes[id].name
                        const on = worn === id
                        return (
                          <Tile
                            key={id}
                            costume={id}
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
                            onClick={() => void progressService.setCostume(on ? null : id)}
                          />
                        )
                      })}
                    </div>
                  </>
                )
              ) : (
                <>
                  <div className={styles.chips} role="group" aria-label={t.wardrobe.categories}>
                    {FILTERS.map((id) => (
                      <button
                        key={id}
                        type="button"
                        className={cx(styles.filter, filter === id && styles.filterOn)}
                        aria-pressed={filter === id}
                        onClick={() => setFilter(id)}
                      >
                        {t.wardrobe.category[id]}
                      </button>
                    ))}
                  </div>
                  <div className={styles.grid}>
                    {shop.map((entry) => {
                      const id = entry.id as CostumeId
                      const name = t.costumes[id].name
                      const have = Boolean(owned[id])
                      return (
                        <Tile
                          key={id}
                          costume={id}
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
        title={preview ? t.wardrobe.confirmTitle(t.costumes[preview].name) : ''}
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
            <Cat costume={preview} animated={false} size={120} label="" />
            <p>{t.wardrobe.confirmPrice(price)}</p>
            <p className={styles.sub}>{t.wardrobe.confirmAfter(koban - price)}</p>
          </div>
        )}
      </BottomSheet>
      <CostumeReward
        costume={reward}
        onClose={() => setReward(null)}
        onWear={(id) => {
          void progressService.setCostume(id)
          setReward(null)
        }}
      />
    </div>
  )
}

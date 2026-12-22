import { Icon, type IconName } from '@/components/ui'
import styles from './PlanCards.module.css'

/** Baris manfaat dengan ubin ikon; `gold` khusus Maneki. */
export function PlanPerks({
  items,
  icons,
  gold = false,
}: {
  items: readonly string[]
  icons: readonly IconName[]
  gold?: boolean
}) {
  return (
    <ul className={styles.perks} data-gold={gold || undefined}>
      {items.map((item, index) => (
        <li key={item}>
          <span className={styles.tile}>
            <Icon name={icons[index] ?? 'check'} size={18} />
          </span>
          {item}
        </li>
      ))}
    </ul>
  )
}

/** Harga Pass: pilihan terakhir (paling hemat) melebar dan disorot. */
export function PassPrices({
  prices,
  perMonth,
}: {
  prices: readonly (readonly string[])[]
  perMonth: string
}) {
  return (
    <dl className={styles.prices}>
      {prices.map(([period, price], index) => {
        const best = index === prices.length - 1
        return (
          <div key={period} data-best={best || undefined}>
            <dt>
              {period}
              {best && <small>{perMonth}</small>}
            </dt>
            <dd>{price}</dd>
          </div>
        )
      })}
    </dl>
  )
}

/** Kartu harga Maneki bernuansa emas. */
export function ManekiPrice({ slots, price }: { slots: string; price: string }) {
  return (
    <div className={styles.maneki}>
      <span className={styles.crown}>
        <Icon name="crown" size={22} />
      </span>
      <p>
        <span className={styles.slots}>{slots}</span>
        <span className={styles.price}>{price}</span>
      </p>
    </div>
  )
}

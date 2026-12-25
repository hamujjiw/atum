import { useState } from 'react'
import { Button, Icon, type IconName } from '@/components/ui'
import type { Bilingual } from '@/domain/announcement'
import { cx } from '@/lib/cx'
import { announcementTexts } from '@/strings/announcement'
import styles from './DatePollModal.module.css'
import { NoteField } from './NoteField'
import { PlanPerks, SlotTag } from './PlanCards'
import { SlideModal } from './SlideModal'

const PLAN_ICONS = ['maneki', 'plan', 'unlock'] as const satisfies readonly IconName[]
/** Baris tabel: Gratis, Pass, Maneki. Urutannya sama dengan `datePoll.compare.rows`. */
const ACCESS = [
  [true, true, true],
  [false, true, true],
  [false, true, true],
  [false, true, true],
  [false, false, true],
] as const

/** Polling tanggal mulai paket: penjelasan, isi tiap paket, paket yang bakal dipilih, pilih tanggal, lalu isian bebas. */
export function DatePollModal({
  locale,
  open,
  dates,
  votes,
  onDone,
  onNote,
  inline,
}: {
  locale: 'id' | 'en'
  open: boolean
  dates: readonly Bilingual[]
  /** Jumlah pilihan pengguna lain per tanggal; null berarti belum ada datanya, jadi hasilnya tidak ditampilkan. */
  votes: readonly number[] | null
  onDone: (date: number, plan: number) => void
  /** Isian bebas di halaman terakhir; tidak dipanggil kalau kosong. */
  onNote?: (note: string) => void
  inline?: boolean
}) {
  const [date, setDate] = useState<number | null>(null)
  const [plan, setPlan] = useState<number | null>(null)
  const [note, setNote] = useState('')
  const p = announcementTexts[locale].datePoll

  const counts =
    date !== null && votes ? votes.map((count, index) => count + (index === date ? 1 : 0)) : null
  const total = counts?.reduce((sum, count) => sum + count, 0) ?? 0

  const option = (
    picked: boolean,
    icon: IconName,
    pick: () => void,
    [name, note]: readonly string[],
    count?: number,
    slots?: string,
  ) => (
    <button
      key={name}
      type="button"
      role="radio"
      aria-checked={picked}
      className={styles.option}
      data-result={count !== undefined || undefined}
      onClick={pick}
    >
      {count !== undefined && (
        <span
          className={styles.bar}
          aria-hidden="true"
          style={{ inlineSize: `${(count / total) * 100}%` }}
        />
      )}
      <span className={styles.tile}>
        <Icon name={picked ? 'check' : icon} size={20} />
      </span>
      <span className={styles.name}>
        {slots ? (
          <span className={styles.limited}>
            {name}
            <SlotTag>{slots}</SlotTag>
          </span>
        ) : (
          name
        )}
        {note && <small>{note}</small>}
      </span>
      {count !== undefined && <span className={styles.count}>{count.toLocaleString(locale)}</span>}
    </button>
  )

  return (
    <SlideModal
      locale={locale}
      open={open}
      inline={inline}
      slides={[
        {
          title: p.intro.title,
          mascot: 'miko',
          dense: true,
          content: (
            <>
              <p>{p.intro.body}</p>
              <div className={styles.free}>
                <span className={styles.freeTile}>
                  <Icon name="unlock" size={22} />
                </span>
                <span>
                  <strong>{p.intro.free}</strong>
                  {p.intro.freeNote}
                </span>
              </div>
              <PlanPerks items={p.intro.list} icons={['lock', 'blocks']} />
            </>
          ),
        },
        {
          title: p.compare.title,
          mascot: 'ace',
          content: (
            <>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <td />
                    {p.compare.plans.map(([name, price, period]) => (
                      <th key={name} scope="col">
                        {name}
                        <b>{price}</b>
                        <small>{period}</small>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {p.compare.rows.map((row, index) => (
                    <tr key={row}>
                      <th scope="row">{row}</th>
                      {ACCESS[index]!.map((yes, column) => (
                        <td key={column} data-yes={yes || undefined}>
                          <Icon name={yes ? 'check' : 'lock'} size={18} />
                          <span className="sr-only">{yes ? p.compare.yes : p.compare.no}</span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className={styles.small}>{p.compare.note}</p>
            </>
          ),
        },
        {
          title: p.plan.title,
          mascot: 'mochi',
          dense: true,
          nextDisabled: plan === null,
          content: (
            <>
              <p>{p.plan.body}</p>
              <div
                className={cx(styles.options, styles.plans)}
                role="radiogroup"
                aria-label={p.plan.title}
              >
                {p.plan.options.map((entry, index) =>
                  option(
                    plan === index,
                    PLAN_ICONS[index]!,
                    () => setPlan(index),
                    entry,
                    undefined,
                    PLAN_ICONS[index] === 'maneki'
                      ? announcementTexts[locale].plan.maneki.slots
                      : undefined,
                  ),
                )}
              </div>
            </>
          ),
        },
        {
          title: p.date.title,
          mascot: 'atum',
          nextDisabled: date === null,
          content: (
            <>
              <p role="status">{counts ? p.date.voted(total) : p.date.body}</p>
              <div className={styles.options} role="radiogroup" aria-label={p.date.title}>
                {dates.map((entry, index) =>
                  option(
                    date === index,
                    'calendar',
                    () => setDate(index),
                    [entry[locale]],
                    counts?.[index],
                  ),
                )}
              </div>
            </>
          ),
        },
        {
          title: p.note.title,
          mascot: 'miko',
          dense: true,
          content: <NoteField tall label={p.note.field} value={note} onChange={setNote} />,
        },
      ]}
      actions={
        <Button
          block
          disabled={date === null || plan === null}
          onClick={() => {
            if (date === null || plan === null) return
            if (note.trim()) onNote?.(note.trim())
            onDone(date, plan)
          }}
        >
          {p.done}
        </Button>
      }
    />
  )
}

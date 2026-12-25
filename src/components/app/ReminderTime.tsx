import { cx } from '@/lib/cx'
import { parseReminderTime } from '@/domain/reminder'
import { useDevicePref } from '@/hooks/useDevicePref'
import { reminderService } from '@/services/reminderService'
import { reminderText as r } from '@/strings/reminder'
import styles from './ReminderTime.module.css'

/** Jam pengingat memakai pemilih jam bawaan HP. */
export function ReminderTime({ large = false }: { large?: boolean }) {
  const [time] = useDevicePref('reminderTime')
  return (
    <input
      type="time"
      className={cx(styles.time, large && styles.large)}
      aria-label={r.timeLabel}
      value={time}
      onChange={(event) => {
        // Pemilih jam bisa dikosongkan; jam lama tetap berlaku.
        if (parseReminderTime(event.target.value)) void reminderService.setTime(event.target.value)
      }}
    />
  )
}

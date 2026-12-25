import { useSyncExternalStore } from 'react'
import page from '@/components/app/Page.module.css'
import { ReminderTime } from '@/components/app/ReminderTime'
import { Switch } from '@/components/app/Segmented'
import { Icon } from '@/components/ui'
import { useDevicePref } from '@/hooks/useDevicePref'
import { cx } from '@/lib/cx'
import { reminderService } from '@/services/reminderService'
import { reminderText as r } from '@/strings/reminder'
import styles from './Settings.module.css'

export default function ReminderRows() {
  const [on] = useDevicePref('reminderOn')
  const denied = useSyncExternalStore(reminderService.subscribe, reminderService.isDenied)
  return (
    <>
      <div className={page.row}>
        <span className={cx(styles.icon, styles.gold)} aria-hidden="true">
          <Icon name="bell" size={20} />
        </span>
        <span className={page.grow}>
          <span>{r.title}</span>
          {on && denied && <span className={page.small}>{r.denied}</span>}
        </span>
        <Switch
          checked={on}
          label={r.title}
          onChange={(value) => void (value ? reminderService.enable() : reminderService.disable())}
        />
      </div>
      {on && (
        <div className={page.row}>
          <span className={page.grow}>{r.time}</span>
          <ReminderTime />
        </div>
      )}
    </>
  )
}

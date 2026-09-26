import { Icon } from '@/components/ui'
import { useAid } from '@/hooks/useReadingAid'
import { audioService } from '@/services'
import { t } from '@/strings/id'
import styles from './Exercises.module.css'

export function ListenButton({ text, label = t.common.listen }: { text: string; label?: string }) {
  const { audio } = useAid()
  if (!audio || !audioService.canPlay(text)) return null
  return (
    <button
      type="button"
      className={styles.say}
      aria-label={label}
      title={label}
      onClick={() => audioService.play(text)}
    >
      <Icon name="volume" />
    </button>
  )
}

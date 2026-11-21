import { Button, Icon } from '@/components/ui'
import { useAid } from '@/hooks/useReadingAid'
import { cx } from '@/lib/cx'
import { audioService } from '@/services'
import { t } from '@/strings'
import styles from './ListenButton.module.css'

export function ListenButton({
  text,
  label = t.common.listen,
  options,
  required = false,
  display = 'icon',
}: {
  text: string
  label?: string
  options?: Parameters<typeof audioService.play>[1]
  required?: boolean
  display?: 'icon' | 'label' | 'wide' | 'prompt'
}) {
  const { audio } = useAid()
  if (!audio && !required) return null
  const slow = options?.slow
  const icon = slow ? 'turtle' : 'volume'
  const prompt = display === 'prompt'
  return (
    <Button
      variant={display === 'icon' || (prompt && !slow) ? 'primary' : 'secondary'}
      size={display === 'icon' || prompt ? 'icon' : 'default'}
      className={cx(styles.flat, prompt && (slow ? styles.slow : styles.prompt))}
      icon={
        <Icon
          name={icon}
          size={prompt ? (slow ? 32 : 48) : display === 'icon' ? 24 : 20}
          strokeWidth={prompt && !slow ? 2.2 : undefined}
        />
      }
      aria-label={label}
      title={label}
      onClick={() => audioService.play(text, options)}
    >
      {display === 'label' ? label : undefined}
    </Button>
  )
}

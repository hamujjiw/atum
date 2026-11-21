import { Button, Icon } from '@/components/ui'
import { useAid } from '@/hooks/useReadingAid'
import { audioService } from '@/services'
import { t } from '@/strings'

export function ListenButton({ text, label = t.common.listen }: { text: string; label?: string }) {
  const { audio } = useAid()
  if (!audio) return null
  return (
    <Button
      size="icon"
      icon={<Icon name="volume" />}
      aria-label={label}
      title={label}
      onClick={() => audioService.play(text)}
    />
  )
}

import { Button, Icon, IconButton } from '@/components/ui'
import { useAid } from '@/hooks/useReadingAid'
import { audioService } from '@/services'
import { t } from '@/strings'

export function ListenButton({
  text,
  label = t.common.listen,
  options,
  required = false,
}: {
  text: string
  label?: string
  options?: Parameters<typeof audioService.play>[1]
  required?: boolean
}) {
  const { audio } = useAid()
  if (!audio && !required) return null
  const play = () => audioService.play(text, options)
  return options?.slow ? (
    <IconButton icon="turtle" variant="soft" label={label} onClick={play} />
  ) : (
    <Button
      size="icon"
      icon={<Icon name="volume" />}
      aria-label={label}
      title={label}
      onClick={play}
    />
  )
}

import { PickGrid } from '@/components/app/PickGrid'
import { usePracticeMarks } from '@/hooks/usePracticeMarks'
import { BottomSheet, Button } from '@/components/ui'
import { localeService } from '@/services/local/localeService'
import { t } from '@/strings'
import { ALL_PARTICLES, PARTICLES } from './particles'

/** Pilih satu partikel atau campuran; hanya partikel yang sudah dipelajari yang tampil. */
export function ParticleSheet({
  open,
  ready,
  onPick,
  onClose,
}: {
  open: boolean
  ready: readonly string[]
  onPick: (particle: string) => void
  onClose: () => void
}) {
  const done = usePracticeMarks('particle')
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={t.patterns.particlesTitle}
      footer={
        <Button block onClick={() => onPick(ALL_PARTICLES)}>
          {t.patterns.particlesAll}
        </Button>
      }
    >
      <PickGrid
        jp
        cells={PARTICLES.filter(({ jp }) => ready.includes(jp)).map(({ jp, use }) => ({
          id: jp,
          text: jp,
          note: use[localeService.locale],
          done: done(jp),
        }))}
        onPick={onPick}
      />
    </BottomSheet>
  )
}

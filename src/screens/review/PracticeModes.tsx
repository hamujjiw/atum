import type { ReactNode } from 'react'
import { DrillActions } from '@/components/app/DrillActions'
import { DrillTile } from '@/components/app/DrillTile'
import type { IconName } from '@/components/ui'
import { FLASH_KEY, FLASH_MIN_WORDS, flashAvailable } from '@/domain/flash'
import { MIN_WORDS, practiceSize, type PracticeKind } from '@/domain/practice'
import { useGuestGate } from '@/hooks/useGuestGate'
import { useActiveSrs } from '@/hooks/useActiveSrs'
import { useAppState } from '@/hooks/useAppState'
import { useSrsDictionary } from '@/hooks/useSrsDictionary'
import { t } from '@/strings'

const MODES: { kind: Exclude<PracticeKind, 'due'>; icon: IconName }[] = [
  { kind: 'weak', icon: 'bulb' },
  { kind: 'listen', icon: 'headphones' },
  { kind: 'bare', icon: 'eyeOff' },
  { kind: 'pairs', icon: 'shuffle' },
]

/** Tombol utama tab Ulangan (`main`) dan semua jenis latihan hafalan di balik tombol Latihan. */
export function PracticeModes({ now, main }: { now: number; main: ReactNode }) {
  const { go, prompt: guestPrompt } = useGuestGate()
  const { progress } = useAppState()
  const srs = useActiveSrs(true)
  const dict = useSrsDictionary(srs.items)
  const flash = flashAvailable(srs.items, dict)
  const best = progress.lessons[FLASH_KEY]?.bestAccuracy ?? 0

  return (
    <>
      <DrillActions
        main={main}
        drills={
          <>
            {MODES.map((mode) => (
              <DrillTile
                key={mode.kind}
                icon={mode.icon}
                title={t.review.modes[mode.kind].name}
                locked={
                  practiceSize(mode.kind, srs.items, dict, now) === 0
                    ? t.review.modeLocked(MIN_WORDS)
                    : undefined
                }
                onClick={() => go(`/ulangan/sesi?jenis=${mode.kind}`)}
              />
            ))}
            <DrillTile
              wide
              icon="bolt"
              title={t.review.flash.name}
              locked={flash ? undefined : t.review.modeLocked(FLASH_MIN_WORDS)}
              note={best > 0 ? t.review.flash.best(best) : undefined}
              onClick={() => go('/ulangan/kilat')}
            />
          </>
        }
      />
      {guestPrompt}
    </>
  )
}

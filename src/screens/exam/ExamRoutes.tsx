import { useMemo, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import type { ExamReward } from '@/components/exam/ExamFx'
import { ExamMode } from '@/components/exam/ExamMode'
import {
  attemptOf,
  n5PawProgress,
  setFor,
  SIMULATION_UNIT,
  simulationSections,
  simulationState,
} from '@/domain/examMode'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { contentService, progressService } from '@/services'
import { t } from '@/strings'

const back = '/ujian/jlpt'

/**
 * Simulasi N5. Percobaan resmi menentukan kelulusan (total ≥ 70% dan tiap bagian ≥ 55%) dan berjeda 24 jam setelah
 * gagal; selain itu percobaan menjadi latihan. Keduanya masuk riwayat. Set soal dipakai bergiliran per percobaan.
 */
export function SimulationRoute() {
  const navigate = useNavigate()
  const { progress } = useAppState()
  const admin = useAdmin()
  const content = useAsync(() => contentService.getSimulation(), [])
  // Dibekukan saat dibuka: percobaan yang tersimpan di akhir tidak mengubah ujian yang sedang tampil.
  const [state] = useState(() => simulationState(progress.units[SIMULATION_UNIT], Date.now()))
  const [reward, setReward] = useState<ExamReward | null>(null)
  const set = content.data ? setFor(content.data.sets, state.attempts.length) : undefined
  const sections = useMemo(
    () => (content.data ? simulationSections(content.data, state.attempts.length) : []),
    [content.data, state.attempts.length],
  )
  if (!admin && !n5PawProgress(progress).unlocked) return <Navigate to={back} replace />
  if (!sections.length || !set) return null
  return (
    <ExamMode
      title={state.official ? t.exam.simTitle : `${t.exam.simTitle} · ${t.exam.practice}`}
      sections={sections}
      practice={!state.official}
      reward={reward}
      onExit={() => navigate(back)}
      onFinished={(scores) =>
        void progressService
          .completeSimulation(attemptOf(set.id, state.official, scores, Date.now()))
          .then((outcome) => {
            if (outcome && (outcome.kobanGained > 0 || outcome.badges.length > 0))
              setReward({
                koban: outcome.kobanGained,
                badge: outcome.badges.includes('lulus-simulasi-n5') ? 'lulus-simulasi-n5' : null,
              })
          })
      }
    />
  )
}

/** Contoh soal: selalu terbuka, tanpa waktu dan tanpa nilai. */
export function SampleRoute() {
  const navigate = useNavigate()
  const content = useAsync(() => contentService.getSimulation(), [])
  const sections = useMemo(
    () =>
      content.data
        ? [{ id: 'kosakata' as const, minutes: null, questions: content.data.samples }]
        : [],
    [content.data],
  )
  if (!sections.length) return null
  return (
    <ExamMode title={t.exam.sampleTitle} sections={sections} sample onExit={() => navigate(back)} />
  )
}

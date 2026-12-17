import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import type { ExamReward } from '@/components/exam/ExamFx'
import { ExamMode } from '@/components/exam/ExamMode'
import {
  attemptOf,
  nextSimulationRun,
  SIMULATIONS,
  simulationSectionsForSet,
  simulationState,
  type SimulationLevel,
} from '@/domain/examMode'
import { levelExamOf } from '@/domain/levelExam'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { contentService, progressService } from '@/services'
import { course } from '@/services/local/contentService'
import { t } from '@/strings'
import { LoginPrompt } from '../login/LoginPrompt'
import { Loading, NotReady } from './NotReady'

const isSimulationLevel = (value: string): value is SimulationLevel => value in SIMULATIONS

/**
 * Ujian tingkat di akhir peta kota terakhir tiap level (Hiroshima untuk N5, Kobe untuk N4, Nagoya untuk N3) dan di
 * Profil: memakai Simulasi JLPT penuh tiga bagian berwaktu dalam mode ujian, tersinkron langsung dengan progres dan
 * lencana simulasi level tersebut.
 */
export function LevelExamRoute() {
  const { level = '' } = useParams()
  const navigate = useNavigate()
  const { progress, auth } = useAppState()
  const admin = useAdmin()
  const normalized = level.toUpperCase()
  const simLevel = isSimulationLevel(normalized) ? normalized : null
  const checkpoint = simLevel ? levelExamOf(course, progress, simLevel, admin) : null
  const unit = simLevel ? SIMULATIONS[simLevel].unit : ''
  const badge = simLevel ? SIMULATIONS[simLevel].badge : null
  const content = useAsync(
    () => (simLevel ? contentService.getSimulation(simLevel) : Promise.resolve(null)),
    [simLevel],
  )
  // Dibekukan saat dibuka supaya penyimpanan hasil di akhir tidak mengubah set ujian yang sedang berjalan.
  const [state] = useState(() => simulationState(progress.units[unit], Date.now()))
  const [reward, setReward] = useState<ExamReward | null>(null)
  const { set, seed } = useMemo(
    () =>
      content.data
        ? nextSimulationRun(content.data.sets, state.attempts)
        : { set: undefined, seed: 0 },
    [content.data, state.attempts],
  )
  const sections = useMemo(
    () => (content.data && set ? simulationSectionsForSet(content.data, set, seed) : []),
    [content.data, set, seed],
  )

  if (!simLevel || !checkpoint?.unlocked) return <NotReady />
  if (!admin && auth.status === 'guest' && progress.guestLessonUsed)
    return (
      <LoginPrompt
        open
        required
        returnTo={`/ujian-jlpt/${simLevel}`}
        onClose={() => navigate('/profil')}
      />
    )
  if (content.status === 'loading') return <Loading />
  if (!sections.length || !set) return <NotReady />

  const title = t.jlpt.exam(simLevel)
  return (
    <ExamMode
      title={state.official ? title : `${title} · ${t.exam.practice}`}
      badge={{ kind: 'jlpt', level: simLevel }}
      sections={sections}
      resultTitle={t.exam.simResultTitle(simLevel)}
      practice={!state.official}
      reward={reward}
      onExit={() => navigate('/belajar')}
      onFinished={(scores) =>
        void progressService
          .completeSimulation(attemptOf(set.id, state.official, scores, Date.now()), simLevel)
          .then((outcome) => {
            if (outcome && badge && (outcome.kobanGained > 0 || outcome.badges.length > 0))
              setReward({
                koban: outcome.kobanGained,
                badge: outcome.badges.includes(badge) ? badge : null,
              })
          })
      }
    />
  )
}

import { useMemo, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { BootSplash } from '@/app/BootSplash'
import type { ExamReward } from '@/components/exam/ExamFx'
import { ExamMode } from '@/components/exam/ExamMode'
import {
  attemptOf,
  JFT_PLAYS,
  JFT_UNIT,
  nextSimulationRun,
  SIMULATIONS,
  simulationPawProgress,
  simulationReleased,
  simulationSectionsForSet,
  simulationState,
  type SimulationLevel,
} from '@/domain/examMode'
import { seededRandom, shuffleIndexedChoices } from '@/domain/shuffle'
import { useAdmin } from '@/hooks/useAdmin'
import { useAdminPending } from '@/hooks/useAdminPending'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { LoadFailed, Loading } from '@/screens/lesson/NotReady'
import { contentService, progressService } from '@/services'
import { t } from '@/strings'

const back = '/ujian/jlpt'

/**
 * Simulasi JLPT satu level. Percobaan resmi menentukan kelulusan (total ≥ 70% dan tiap bagian ≥ 55%) dan berjeda
 * 24 jam setelah gagal; selain itu percobaan menjadi latihan. Keduanya masuk riwayat. Set soal dipakai bergiliran
 * per percobaan.
 */
export function SimulationRoute({ level }: { level: SimulationLevel }) {
  const { progress } = useAppState()
  const admin = useAdmin()
  const blocked =
    !admin && (!simulationReleased(level) || !simulationPawProgress(progress, level).unlocked)
  if (useAdminPending(blocked)) return <BootSplash overlay />
  if (blocked) return <Navigate to={back} replace />
  return <SimulationLoader key={level} level={level} />
}

function SimulationLoader({ level }: { level: SimulationLevel }) {
  const navigate = useNavigate()
  const { progress } = useAppState()
  const { unit, badge } = SIMULATIONS[level]
  const content = useAsync(() => contentService.getSimulation(level), [level])
  // Dibekukan saat dibuka: percobaan yang tersimpan di akhir tidak mengubah ujian yang sedang tampil.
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
  if (content.status === 'loading') return <Loading />
  if (content.status === 'failed') return <LoadFailed onRetry={content.retry} back={back} />
  if (!sections.length || !set) return null
  const title = t.exam.simTitle(level)
  return (
    <ExamMode
      title={state.official ? title : `${title} (${t.exam.practice})`}
      badge={{ kind: 'jlpt', level }}
      sections={sections}
      resultTitle={t.exam.simResultTitle(level)}
      practice={!state.official}
      reward={reward}
      onExit={() => navigate(back)}
      onFinished={(scores) =>
        void progressService
          .completeSimulation(attemptOf(set.id, state.official, scores, Date.now()), level)
          .then((outcome) => {
            if (outcome && (outcome.kobanGained > 0 || outcome.badges.length > 0))
              setReward({
                koban: outcome.kobanGained,
                badge: outcome.badges.includes(badge) ? badge : null,
              })
          })
      }
    />
  )
}

/** Contoh soal: selalu terbuka (level yang sudah rilis), tanpa waktu dan tanpa nilai. */
export function SampleRoute({ level }: { level: SimulationLevel }) {
  const admin = useAdmin()
  const blocked = !admin && !simulationReleased(level)
  if (useAdminPending(blocked)) return <BootSplash overlay />
  if (blocked) return <Navigate to={back} replace />
  return <SampleLoader key={level} level={level} />
}

function SampleLoader({ level }: { level: SimulationLevel }) {
  const navigate = useNavigate()
  const content = useAsync(() => contentService.getSimulation(level), [level])
  const sections = useMemo(
    () =>
      content.data
        ? [
            {
              id: 'kosakata' as const,
              minutes: null,
              questions: content.data.samples.map((question) =>
                shuffleIndexedChoices(question, seededRandom(`sample:${level}:${question.id}`)),
              ),
            },
          ]
        : [],
    [content.data, level],
  )
  if (content.status === 'loading') return <Loading />
  if (content.status === 'failed') return <LoadFailed onRetry={content.retry} back={back} />
  if (!sections.length) return null
  return (
    <ExamMode
      title={t.exam.sampleTitle}
      badge={{ kind: 'jlpt', level }}
      sections={sections}
      sample
      onExit={() => navigate(back)}
    />
  )
}

/** Contoh soal JFT-Basic: gratis dan terbuka untuk semua, satu soal per jenis soal resmi, tanpa waktu dan tanpa nilai. */
export function JftSampleRoute() {
  const navigate = useNavigate()
  const content = useAsync(() => contentService.getJftSample(), [])
  const sections = useMemo(
    () =>
      (content.data?.sections ?? []).map((section) => ({
        ...section,
        minutes: null,
        plays: section.id === 'mendengar' ? JFT_PLAYS : undefined,
      })),
    [content.data],
  )
  if (content.status === 'loading') return <Loading />
  if (content.status === 'failed') return <LoadFailed onRetry={content.retry} back="/ulangan" />
  if (!sections.length) return null
  return (
    <ExamMode
      title={t.exam.sampleTitle}
      badge={{ kind: 'jft' }}
      sections={sections}
      sample
      sampleRules={t.exam.jftRules}
      rule={{ total: 0, section: 0 }}
      onExit={() => navigate('/ulangan')}
    />
  )
}

/**
 * Simulasi JFT-Basic: 48 soal, satu waktu 60 menit untuk empat bagian, seperti tes aslinya. Hasilnya persen per bagian,
 * tanpa lulus atau gagal dan tanpa tiruan nilai resmi. Belum dijual, jadi hanya untuk admin.
 */
export function JftSimulationRoute() {
  const admin = useAdmin()
  if (useAdminPending(!admin)) return <BootSplash overlay />
  if (!admin) return <Navigate to="/ulangan" replace />
  return <JftSimulationLoader />
}

function JftSimulationLoader() {
  const navigate = useNavigate()
  const { progress } = useAppState()
  const content = useAsync(() => contentService.getJftSimulation(), [])
  // Dibekukan saat dibuka: percobaan yang tersimpan di akhir tidak mengganti set yang sedang tampil.
  const [attempts] = useState(() => progress.units[JFT_UNIT]?.attempts ?? [])
  const set = useMemo(
    () => (content.data ? nextSimulationRun(content.data.sets, attempts).set : undefined),
    [content.data, attempts],
  )
  const sections = useMemo(
    () =>
      (set?.sections ?? []).map((section) => ({
        ...section,
        minutes: null,
        plays: section.id === 'mendengar' ? JFT_PLAYS : undefined,
      })),
    [set],
  )
  if (content.status === 'loading') return <Loading />
  if (content.status === 'failed') return <LoadFailed onRetry={content.retry} back="/ulangan" />
  if (!content.data || !set) return null
  const rule = { total: 0, section: 0 }
  return (
    <ExamMode
      title={t.exam.jftSim.title}
      badge={{ kind: 'jft' }}
      sections={sections}
      totalMinutes={content.data.minutes}
      resultTitle={t.exam.jftSim.result}
      rule={rule}
      onExit={() => navigate('/ulangan')}
      onFinished={(scores) =>
        void progressService.completeJft({
          ...attemptOf(set.id, false, scores, Date.now(), rule),
          passed: false,
        })
      }
    />
  )
}

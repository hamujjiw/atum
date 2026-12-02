import { useMemo } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { ExamMode } from '@/components/exam/ExamMode'
import { n5PawProgress, simulationSections } from '@/domain/examMode'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { contentService } from '@/services'
import { t } from '@/strings'

const back = '/ulangan'

/** Simulasi N5. Belum menyimpan progres: baru bagian 1 dan 2 yang ada (Rancangan Ujian bagian 8). */
export function SimulationRoute() {
  const navigate = useNavigate()
  const { progress } = useAppState()
  const admin = useAdmin()
  const content = useAsync(() => contentService.getSimulation(), [])
  const sections = useMemo(
    () => (content.data ? simulationSections(content.data) : []),
    [content.data],
  )
  if (!admin && !n5PawProgress(progress).unlocked) return <Navigate to={back} replace />
  if (!sections.length) return null
  return <ExamMode title={t.exam.simTitle} sections={sections} onExit={() => navigate(back)} />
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

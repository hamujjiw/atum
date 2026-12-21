import { useMemo } from 'react'
import { citiesOf, HIDDEN_CITIES, isUpcomingLevel } from '@/domain/city'
import { catalogEntry, type ItemTier } from '@/domain/closet'
import { cityLevelProgressOf, learnedSrsOf, learningCounts } from '@/domain/journey'
import { kanaPassed } from '@/domain/kanaGate'
import { paw01, pawEvidence } from '@/domain/paw01'
import { paw02 } from '@/domain/paw02'
import { pawCourse } from '@/domain/pawCourse'
import { pawCityOf } from '@/domain/pawMap'
import { pawWordCount } from '@/domain/pawWords'
import { formatShareProgressLine, resolveShareOwnerName } from '@/domain/shareProgress'
import { useAdmin, useLearnedView } from '@/hooks/useAdmin'
import { useCity } from '@/hooks/useCity'
import { useCourseView } from '@/hooks/useCourseView'
import { useCatLook, useCatName, useMascot, useWear } from '@/hooks/useMascot'
import { useOpenCities } from '@/hooks/useOpenCities'
import { useStats } from '@/hooks/useStats'
import { course, itemsById } from '@/services/local/contentService'
import { t } from '@/strings'

/**
 * Data kartu Bagikan dari hook dan layanan yang ada (tanpa akses `localStorage` langsung).
 * Kostum selalu mengambil kostum yang benar-benar dipakai dan dimiliki pengguna (`useWear`).
 */
export function useShareProgressData(streakOverride?: number) {
  const { auth, user, progress, srs } = useLearnedView()
  const stats = useStats()
  const courseView = useCourseView()
  const { city } = useCity(courseView)
  const { open: openCities } = useOpenCities()
  const admin = useAdmin()
  const catName = useCatName()
  const look = useCatLook()
  const wear = useWear()
  const mascot = useMascot()

  const allCities = useMemo(() => citiesOf(course), [])
  const pawsDone = useMemo(() => {
    const visible = (id: string) => {
      const entry = allCities.find((item) => item.id === id)
      if (entry && isUpcomingLevel(entry.jlptLevel ?? '')) return false
      return admin || !HIDDEN_CITIES.includes(id)
    }
    return [paw01, paw02, ...pawCourse].filter((paw) => {
      const pawCity = pawCityOf(paw.id)
      return (!pawCity || visible(pawCity)) && pawEvidence(progress, 'palm', paw.id)
    }).length
  }, [allCities, admin, progress])

  const learnedSrs = useMemo(() => learnedSrsOf(srs.items, srs.words), [srs.items, srs.words])
  const counts = useMemo(() => learningCounts(learnedSrs, itemsById), [learnedSrs])
  const wordsCount = useMemo(
    () => pawWordCount(openCities, srs.items).introduced,
    [openCities, srs.items],
  )
  const levelProgress = useMemo(
    () => cityLevelProgressOf(course, progress, city.meta.id, admin),
    [progress, city.meta.id, admin],
  )

  const inKanaStage = !admin && !kanaPassed(progress.kana) && pawsDone === 0
  const streak = streakOverride ?? stats.streak
  const cityName = city.meta.name
  const progressText = formatShareProgressLine({
    inKanaStage,
    cityName,
    pawsDone,
    kanaLabel: t.share.kanaStage,
    pawCount: t.share.pawCount,
  })

  const level = inKanaStage ? null : (levelProgress?.level ?? null)
  const entry = wear ? catalogEntry(wear) : undefined
  const costumeTier: ItemTier | null = entry?.tier ?? null
  const costumeName = wear ? t.sets[wear].name : null
  const costumeTierLabel = costumeTier ? t.wardrobe.tier[costumeTier] : null

  const ownerName = resolveShareOwnerName(auth.status, user?.displayName, catName)

  return {
    ownerName,
    catName,
    look,
    wear,
    mascot,
    streak,
    streakText: t.share.streakLabel,
    streakShortLabel: t.share.streakShort,
    progressText,
    inKanaStage,
    cityName,
    pawsDone,
    level,
    wordsCount,
    kanjiCount: counts.kanji,
    wordsLabel: t.profile.words,
    kanjiLabel: t.profile.kanji,
    costumeName,
    costumeTier,
    costumeTierLabel,
  }
}

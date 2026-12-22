import { lazy, Suspense, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import page from '@/components/app/Page.module.css'
import { Button, Icon, ProgressBar } from '@/components/ui'
import {
  countLearnedKotobaN3,
  kotobaN3ThemeLearned,
  type KotobaN3Category,
} from '@/domain/kotobaN3'
import { canAccessKotobaN3 } from '@/domain/kotobaN3Gate'
import { usePaidLock } from '@/hooks/useAccess'
import { useAskLock } from '@/hooks/useAskLock'
import { useAsync } from '@/hooks/useAsync'
import { useGuestGate } from '@/hooks/useGuestGate'
import { useLearnedView } from '@/hooks/useAdmin'
import { useOpenCities } from '@/hooks/useOpenCities'
import { cx } from '@/lib/cx'
import { LoadFailed, Loading } from '@/screens/lesson/NotReady'
import { loadKotobaN3 } from '@/services/local/kotobaN3Service'
import { t } from '@/strings'
import { n3Strings } from '@/strings/kotobaN3'
import styles from './KotobaN3.module.css'

const PaidLocked = lazy(() => import('@/screens/plans/PaidLocked'))

type Filter = 'all' | KotobaN3Category
const FILTERS: readonly Filter[] = ['all', 'noun', 'adverb', 'katakana', 'verb', 'adjective']

export function KotobaN3Hub() {
  const navigate = useNavigate()
  const { go, prompt: guestPrompt } = useGuestGate()
  const { open: openCities } = useOpenCities()
  const { srs } = useLearnedView()
  const [filter, setFilter] = useState<Filter>('all')
  const unlocked = canAccessKotobaN3(openCities)
  const paid = !usePaidLock().canOpenPath('/kata/n3')
  useAskLock(true)
  const content = useAsync(
    () => (unlocked && !paid ? loadKotobaN3() : Promise.resolve(null)),
    [unlocked, paid],
  )

  const pack = content.data
  const learned = useMemo(() => countLearnedKotobaN3(srs.items), [srs.items])
  const themes = useMemo(() => {
    if (!pack) return []
    return filter === 'all' ? pack.themes : pack.themes.filter((theme) => theme.category === filter)
  }, [pack, filter])

  if (!unlocked) {
    return (
      <main className={page.page}>
        <div className={styles.topRow}>
          <button type="button" className={styles.back} onClick={() => navigate('/kata')}>
            <Icon name="chevronLeft" size={18} />
            {n3Strings.backToWords}
          </button>
        </div>
        <div className={styles.titleRow}>
          <h1 className={page.title}>{t.words.n3Title}</h1>
          <span className={styles.badge}>{t.words.n3Badge}</span>
        </div>
        <section className={styles.lockedBox} aria-label={t.words.n3Title}>
          <span className={styles.lockedIcon} aria-hidden="true">
            <Icon name="lock" size={24} />
          </span>
          <p className={styles.lockedText}>{t.words.n3Locked}</p>
          <Button variant="secondary" onClick={() => navigate('/kata')}>
            {n3Strings.backToWords}
          </Button>
        </section>
      </main>
    )
  }

  if (paid)
    return (
      <Suspense fallback={<Loading />}>
        <PaidLocked />
      </Suspense>
    )
  if (content.status === 'failed') return <LoadFailed onRetry={content.retry} back="/kata" />
  if (!pack) return <Loading />

  return (
    <main className={page.page}>
      <section className={styles.header}>
        <div className={styles.topRow}>
          <button type="button" className={styles.back} onClick={() => navigate('/kata')}>
            <Icon name="chevronLeft" size={18} />
            {n3Strings.backToWords}
          </button>
        </div>
        <div className={styles.titleRow}>
          <h1 className={page.title}>{t.words.n3Title}</h1>
          <span className={styles.badge}>{t.words.n3Badge}</span>
        </div>
        <div className={styles.progressMeta}>
          <span>{n3Strings.progress(learned, pack.totalWords)}</span>
          <span>{n3Strings.themeCount(learned, pack.totalWords)}</span>
        </div>
        <ProgressBar
          value={pack.totalWords > 0 ? learned / pack.totalWords : 0}
          label={t.words.n3Title}
        />
        {learned > 0 && (
          <Button block onClick={() => go('/latihan-kata/n3')}>
            {n3Strings.practiceAll}
          </Button>
        )}
      </section>

      <div className={styles.filters} role="tablist" aria-label={t.words.n3Title}>
        {FILTERS.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={filter === cat}
            className={cx(styles.chip, filter === cat && styles.chipOn)}
            onClick={() => setFilter(cat)}
          >
            {n3Strings.categories[cat]}
          </button>
        ))}
      </div>

      <section className={styles.themeList} aria-label={t.words.n3Title}>
        {themes.map((theme) => {
          const themeLearned = kotobaN3ThemeLearned(theme, srs.items)
          const total = theme.words.length
          return (
            <button
              key={theme.id}
              type="button"
              className={styles.themeCard}
              onClick={() => navigate(`/kata/n3/${theme.id}`)}
            >
              <span className={styles.themeBody}>
                <span className={styles.themeHead}>
                  <span className={styles.themeTitle}>{theme.title}</span>
                  <span className={styles.themeCount}>
                    {n3Strings.themeCount(themeLearned, total)}
                  </span>
                </span>
                <ProgressBar value={total > 0 ? themeLearned / total : 0} label={theme.title} />
              </span>
              <Icon name="chevronRight" size={20} className={styles.themeArrow} />
            </button>
          )
        })}
      </section>
      {guestPrompt}
    </main>
  )
}

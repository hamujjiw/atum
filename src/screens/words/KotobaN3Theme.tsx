import { useEffect, useMemo, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import page from '@/components/app/Page.module.css'
import { ReadingWord } from '@/components/exercises/HintText'
import { BottomSheet, Button, Icon, Jp, ProgressBar } from '@/components/ui'
import { KanjiRuby } from '@/components/ui/KanjiRuby'
import { kotobaN3ThemeLearned, type KotobaN3Word } from '@/domain/kotobaN3'
import { canAccessKotobaN3 } from '@/domain/kotobaN3Gate'
import { MASTERED_LEVEL } from '@/domain/srs'
import { usePaidLock } from '@/hooks/useAccess'
import { useAskLock } from '@/hooks/useAskLock'
import { useAsync } from '@/hooks/useAsync'
import { useGuestGate } from '@/hooks/useGuestGate'
import { useLearnedView } from '@/hooks/useAdmin'
import { useOpenCities } from '@/hooks/useOpenCities'
import { cx } from '@/lib/cx'
import { LoadFailed, Loading } from '@/screens/lesson/NotReady'
import { audioService } from '@/services'
import { loadKotobaN3 } from '@/services/local/kotobaN3Service'
import { t } from '@/strings'
import { n3Strings } from '@/strings/kotobaN3'
import wordStyles from './Words.module.css'
import styles from './KotobaN3.module.css'

const DOTS = MASTERED_LEVEL - 1
const LEARN_BATCH = 3

function Level({ level }: { level: number }) {
  if (level >= MASTERED_LEVEL)
    return <Icon name="star" size={16} strokeWidth={2.6} className={wordStyles.star} />
  return (
    <span className={wordStyles.dots} aria-hidden="true">
      {Array.from({ length: DOTS }, (_, index) => (
        <span key={index} className={cx(wordStyles.dot, index < level && wordStyles.dotOn)} />
      ))}
    </span>
  )
}

export function KotobaN3Theme() {
  const { themeId } = useParams()
  const navigate = useNavigate()
  const { go, prompt: guestPrompt } = useGuestGate()
  const { open: openCities } = useOpenCities()
  const { srs } = useLearnedView()
  const [open, setOpen] = useState<KotobaN3Word | null>(null)
  const { canOpenPath } = usePaidLock()
  useAskLock(true)
  const unlocked = canAccessKotobaN3(openCities) && canOpenPath('/kata/n3')
  const content = useAsync(() => (unlocked ? loadKotobaN3() : Promise.resolve(null)), [unlocked])

  const pack = content.data
  const theme = useMemo(
    () => pack?.themes.find((entry) => entry.id === themeId) ?? null,
    [pack, themeId],
  )
  const wordsByKey = useMemo(() => {
    const map = new Map<string, KotobaN3Word>()
    for (const entry of pack?.themes ?? []) {
      for (const word of entry.words) map.set(word.key, word)
    }
    return map
  }, [pack])

  useEffect(() => {
    if (!theme) return
    audioService.preload(theme.words.map((word) => word.audioText ?? word.kana))
  }, [theme])

  if (!unlocked) return <Navigate to="/kata/n3" replace />
  if (content.status === 'failed') return <LoadFailed onRetry={content.retry} back="/kata/n3" />
  if (!pack) return <Loading />
  if (!theme) return <Navigate to="/kata/n3" replace />

  const learned = kotobaN3ThemeLearned(theme, srs.items)
  const total = theme.words.length
  const remaining = Math.max(0, total - learned)
  const learnBatch = Math.min(LEARN_BATCH, remaining)

  const record = (id: string) => srs.items[id]
  const status = (word: KotobaN3Word) => {
    const item = record(word.id)
    if (!item) return t.words.notLearned
    return item.lvl > 0 ? t.words.level(item.lvl) : t.words.introduced
  }
  const speakWord = (word: KotobaN3Word, slow = false) =>
    audioService.play(word.audioText ?? word.kana, slow ? { slow: true } : undefined)
  const tap = (word: KotobaN3Word) => {
    void speakWord(word)
    setOpen(word)
  }

  const openLevel = open ? (record(open.id)?.lvl ?? 0) : 0
  const partner = open?.pair ? wordsByKey.get(open.pair) : undefined

  return (
    <main className={page.page}>
      <section className={styles.header}>
        <div className={styles.topRow}>
          <button type="button" className={styles.back} onClick={() => navigate('/kata/n3')}>
            <Icon name="chevronLeft" size={18} />
            {n3Strings.backToThemes}
          </button>
        </div>
        <div className={styles.titleRow}>
          <h1 className={page.title}>{theme.title}</h1>
          <span className={styles.badge}>{t.words.n3Badge}</span>
        </div>
        <div className={styles.progressMeta}>
          <span>{n3Strings.progress(learned, total)}</span>
          <span>{n3Strings.themeCount(learned, total)}</span>
        </div>
        <ProgressBar value={total > 0 ? learned / total : 0} label={theme.title} />
        <div className={styles.actions}>
          {learnBatch > 0 && (
            <Button block onClick={() => go(`/latihan-kata/n3/${theme.id}?mode=learn`)}>
              {n3Strings.learnNew(learnBatch)}
            </Button>
          )}
          {learned > 0 && (
            <Button
              variant={learnBatch > 0 ? 'secondary' : 'primary'}
              block
              onClick={() => go(`/latihan-kata/n3/${theme.id}?mode=practice`)}
            >
              {n3Strings.practiceTheme}
            </Button>
          )}
        </div>
      </section>

      <section className={wordStyles.section} aria-label={theme.title}>
        <div className={wordStyles.grid}>
          {theme.words.map((word) => {
            const item = record(word.id)
            const level = item?.lvl ?? 0
            return (
              <button
                key={word.id}
                type="button"
                className={cx(
                  wordStyles.cell,
                  !item && wordStyles.cellNew,
                  level >= MASTERED_LEVEL && wordStyles.cellMastered,
                )}
                aria-label={t.words.cellLabel(word.jp, word.meaning, status(word))}
                onClick={() => tap(word)}
              >
                <Jp className={cx(wordStyles.word, word.jp.length > 6 && wordStyles.wordLong)}>
                  <ReadingWord text={word.jp} kana={word.kana} />
                </Jp>
                <span className={wordStyles.meaning} aria-hidden="true">
                  {word.meaning}
                </span>
                {level > 0 && <Level level={level} />}
              </button>
            )
          })}
        </div>
      </section>

      <BottomSheet
        open={open !== null}
        ariaLabel={open ? open.jp : theme.title}
        onClose={() => setOpen(null)}
      >
        {open && (
          <div className={wordStyles.sheet}>
            <Jp className={wordStyles.sheetWord}>
              <ReadingWord text={open.jp} kana={open.kana} />
            </Jp>
            <span className={wordStyles.sheetMeaning}>{open.meaning}</span>
            <span className={wordStyles.sheetLevel}>
              {openLevel > 0 && <Level level={openLevel} />}
              {status(open)}
            </span>

            {open.pairRole && partner && (
              <div className={styles.pairRow}>
                <span className={styles.pairTag}>
                  {open.pairRole === 'vi' ? n3Strings.pairVi : n3Strings.pairVt}
                </span>
                <button type="button" className={styles.pairLink} onClick={() => tap(partner)}>
                  <span>{n3Strings.pairWith}</span>
                  <Jp>
                    <ReadingWord text={partner.jp} kana={partner.kana} />
                  </Jp>
                </button>
              </div>
            )}

            <div className={styles.audioRow}>
              <button
                type="button"
                className={styles.audioBtn}
                onClick={() => speakWord(open, false)}
              >
                <Icon name="volume" size={18} />
                {t.common.listen}
              </button>
              <button
                type="button"
                className={styles.audioBtn}
                onClick={() => speakWord(open, true)}
              >
                <Icon name="turtle" size={18} />
                {t.latsol.slow}
              </button>
            </div>

            <div className={styles.exampleBox}>
              <div className={styles.exampleHead}>
                <span className={styles.exampleLabel}>{n3Strings.example}</span>
                <div className={styles.exampleAudio}>
                  <button
                    type="button"
                    className={styles.exampleBtn}
                    aria-label={t.common.listen}
                    onClick={() => audioService.play(open.example.kana)}
                  >
                    <Icon name="volume" size={16} />
                  </button>
                  <button
                    type="button"
                    className={styles.exampleBtn}
                    aria-label={t.latsol.slow}
                    onClick={() => audioService.play(open.example.kana, { slow: true })}
                  >
                    <Icon name="turtle" size={16} />
                  </button>
                </div>
              </div>
              <p className={styles.exampleJp} lang="ja">
                <KanjiRuby text={open.example.jp} kana={open.example.kana} />
              </p>
              <p className={styles.exampleMeaning}>{open.example.meaning}</p>
            </div>
          </div>
        )}
      </BottomSheet>
      {guestPrompt}
    </main>
  )
}

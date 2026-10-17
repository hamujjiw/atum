import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { Button, Cat, Icon, IconButton, Jp, Modal, type IconName } from '@/components/ui'
import { monthsToN5, SUGGESTED_GOAL } from '@/domain/focus'
import type { DailyGoal } from '@/domain/goals'
import { useAppState } from '@/hooks/useAppState'
import { useStats } from '@/hooks/useStats'
import { cx } from '@/lib/cx'
import { progressService } from '@/services'
import type { KanaKnowledge, Reason } from '@/services/types'
import { t } from '@/strings'
import styles from './Onboarding.module.css'

const reasons: { value: Reason; icon: IconName }[] = [
  { value: 'budaya', icon: 'star' },
  { value: 'kerja', icon: 'user' },
  { value: 'studi', icon: 'book' },
  { value: 'penasaran', icon: 'eye' },
]
const goals: DailyGoal[] = [1, 2, 4]
const kanaOptions: { value: KanaKnowledge; glyph: string }[] = [
  { value: 'none', glyph: '？' },
  { value: 'hiragana', glyph: 'あ' },
  { value: 'both', glyph: 'アあ' },
]

function Option({
  selected,
  onSelect,
  icon,
  title,
  detail,
  badge,
}: {
  selected: boolean
  onSelect: () => void
  icon: ReactNode
  title: string
  detail?: string
  badge?: string
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      className={cx(styles.option, selected && styles.selected)}
      onClick={onSelect}
    >
      <span className={styles.optionIcon}>{icon}</span>
      <span className={styles.optionText}>
        <span>{title}</span>
        {detail && <span className={styles.detail}>{detail}</span>}
      </span>
      {badge && <span className={styles.badge}>{badge}</span>}
    </button>
  )
}

export function Onboarding() {
  const navigate = useNavigate()
  const { user } = useAppState()
  const { cat } = useStats()
  const [nope, setNope] = useState(false)
  const [step, setStep] = useState(0)
  const [reason, setReason] = useState<Reason | null>(null)
  const [goal, setGoal] = useState<DailyGoal | null>(2)
  const [kana, setKana] = useState<KanaKnowledge | null>(null)
  const ready = [reason, goal, kana][step] !== null

  const next = async () => {
    if (step < 2) {
      if (step === 0 && reason) setGoal(SUGGESTED_GOAL[reason])
      setStep(step + 1)
      return
    }
    if (!reason || !goal || !kana) return
    await progressService.completeOnboarding({ reason, dailyGoal: goal, kana })
    navigate(kana === 'none' ? '/pelajaran/u1-l1' : '/tes', { replace: true })
  }

  return (
    <main className={styles.screen}>
      <Modal
        open={user?.notice === 'reset'}
        title={t.notice.resetTitle}
        role="alertdialog"
        actions={
          <Button block onClick={() => void progressService.dismissNotice()}>
            {t.notice.resetButton}
          </Button>
        }
      >
        <p>{t.notice.resetBody}</p>
      </Modal>
      <Modal
        open={nope}
        onClose={() => setNope(false)}
        showClose={false}
        title={t.onboarding.anime.nopeTitle}
        illustration={<Cat stage={cat.stage} mood="sad" size={120} label="" />}
        actions={
          <Button block onClick={() => setNope(false)}>
            {t.onboarding.anime.back}
          </Button>
        }
      >
        <p>{t.onboarding.anime.nopeBody}</p>
      </Modal>
      <div className={styles.top}>
        <IconButton
          icon="chevronLeft"
          label={t.common.back}
          onClick={() => (step === 0 ? navigate('/kenalan') : setStep(step - 1))}
        />
        <div className={styles.steps} role="img" aria-label={t.onboarding.step(step + 1, 3)}>
          {[0, 1, 2].map((index) => (
            <span key={index} className={cx(index <= step && styles.stepOn)} />
          ))}
        </div>
        <span className={styles.stepText}>{step + 1}/3</span>
      </div>

      <div
        className={styles.body}
        role="radiogroup"
        aria-labelledby="judul-langkah"
        data-grid={step === 0 || undefined}
      >
        {step === 0 && (
          <>
            <h1 id="judul-langkah" className={styles.title}>
              {t.onboarding.reasonTitle}
            </h1>
            {reasons.map((item) => (
              <Option
                key={item.value}
                selected={reason === item.value}
                onSelect={() => setReason(item.value)}
                icon={<Icon name={item.icon} />}
                title={t.onboarding.reasons[item.value]}
                detail={t.onboarding.reasonDetails[item.value]}
              />
            ))}
            <Option
              selected={false}
              onSelect={() => setNope(true)}
              icon={<Icon name="crown" />}
              title={t.onboarding.anime.name}
              detail={t.onboarding.anime.detail}
            />
          </>
        )}
        {step === 1 && (
          <>
            <h1 id="judul-langkah" className={styles.title}>
              {t.onboarding.goalTitle}
            </h1>
            {goals.map((value) => (
              <Option
                key={value}
                selected={goal === value}
                onSelect={() => setGoal(value)}
                icon={<span className={styles.goalNum}>{value}</span>}
                title={t.onboarding.goals[value].name}
                detail={t.onboarding.goalEstimate(
                  t.onboarding.goals[value].detail,
                  monthsToN5(value),
                )}
                badge={
                  value === (reason ? SUGGESTED_GOAL[reason] : 2)
                    ? t.onboarding.recommended
                    : undefined
                }
              />
            ))}
            <p className={styles.hint}>
              {reason && `${t.onboarding.goalFor[reason]} `}
              {t.onboarding.goalHint}
            </p>
          </>
        )}
        {step === 2 && (
          <>
            <h1 id="judul-langkah" className={styles.title}>
              {t.onboarding.kanaTitle}
            </h1>
            {kanaOptions.map((item) => (
              <Option
                key={item.value}
                selected={kana === item.value}
                onSelect={() => setKana(item.value)}
                icon={<Jp>{item.glyph}</Jp>}
                title={t.onboarding.kana[item.value].name}
                detail={t.onboarding.kana[item.value].detail}
              />
            ))}
          </>
        )}
      </div>

      <div className={styles.foot}>
        <Button block disabled={!ready} onClick={next}>
          {t.common.continue}
        </Button>
      </div>
    </main>
  )
}

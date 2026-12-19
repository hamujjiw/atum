import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { Button, Icon, IconButton, Jp, type IconName } from '@/components/ui'
import { KANA_STAGE_PATH } from '@/domain/kanaGate'
import { SUGGESTED_GOAL } from '@/domain/focus'
import type { DailyGoal } from '@/domain/goals'
import { cx } from '@/lib/cx'
import { progressService } from '@/services'
import type { KanaKnowledge, Reason } from '@/services/types'
import { t } from '@/strings'
import { OnboardingRoute } from './OnboardingRoute'
import styles from './Onboarding.module.css'

const reasons: { value: Reason; icon: IconName }[] = [
  { value: 'budaya', icon: 'star' },
  { value: 'kerja', icon: 'briefcase' },
  { value: 'studi', icon: 'book' },
  { value: 'penasaran', icon: 'eye' },
]
const goals: DailyGoal[] = [1, 2, 4]
const steps = ['reason', 'goal', 'kana', 'route'] as const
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
      <span className={styles.optionIcon} aria-hidden="true">
        {icon}
      </span>
      <span className={styles.optionText}>
        {badge ? (
          <span className={styles.optionHead}>
            <span>{title}</span>
            <span className={styles.badge}>{badge}</span>
          </span>
        ) : (
          <span>{title}</span>
        )}
        {detail && <span className={styles.detail}>{detail}</span>}
      </span>
    </button>
  )
}

export function Onboarding() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [reason, setReason] = useState<Reason | null>(null)
  const [goal, setGoal] = useState<DailyGoal | null>(2)
  const [kana, setKana] = useState<KanaKnowledge | null>(null)
  const [busy, setBusy] = useState(false)
  const current = steps[step]
  const ready = [reason, goal, kana, true][step] !== null

  const next = async () => {
    if (busy) return
    if (current !== 'route') {
      if (step === 0 && reason) setGoal(SUGGESTED_GOAL[reason])
      setStep(step + 1)
      return
    }
    if (!reason || !goal || !kana) return
    setBusy(true)
    try {
      await progressService.completeOnboarding({ reason, dailyGoal: goal, kana })
      navigate(kana === 'both' ? `${KANA_STAGE_PATH}/tes` : KANA_STAGE_PATH, {
        replace: true,
        state: kana === 'both' ? { fromOnboarding: true } : undefined,
      })
    } catch {
      setBusy(false)
    }
  }

  return (
    <main className={styles.screen}>
      <div className={styles.top}>
        <IconButton
          icon="chevronLeft"
          label={t.common.back}
          onClick={() => (step === 0 ? navigate('/kenalan') : setStep(step - 1))}
        />
        <div
          className={styles.steps}
          role="img"
          aria-label={t.onboarding.step(step + 1, steps.length)}
        >
          {steps.map((key, index) => (
            <span key={key} className={cx(index <= step && styles.stepOn)} />
          ))}
        </div>
        <span className={styles.stepText}>
          {step + 1}/{steps.length}
        </span>
      </div>

      <div
        className={styles.body}
        role={current === 'route' ? undefined : 'radiogroup'}
        aria-labelledby="judul-langkah"
        data-grid={current === 'reason' || undefined}
      >
        {current === 'reason' && (
          <>
            <h1 id="judul-langkah" className={styles.title}>
              {t.onboarding.reasonTitle}
            </h1>
            <p className={cx(styles.hint, styles.jlpt)}>{t.onboarding.jlpt}</p>
            {reasons.map((item) => (
              <Option
                key={item.value}
                selected={reason === item.value}
                onSelect={() => setReason(item.value)}
                icon={<Icon name={item.icon} />}
                title={t.onboarding.reasons[item.value]}
              />
            ))}
          </>
        )}
        {current === 'goal' && (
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
                detail={t.onboarding.goals[value].detail}
                badge={
                  value === (reason ? SUGGESTED_GOAL[reason] : 2)
                    ? t.onboarding.recommended
                    : undefined
                }
              />
            ))}
            <p className={styles.hint}>{t.onboarding.goalHint}</p>
          </>
        )}
        {current === 'kana' && (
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
                title={t.onboarding.kana[item.value]}
                detail={t.onboarding.kanaDetail[item.value]}
              />
            ))}
          </>
        )}
        {current === 'route' && <OnboardingRoute skipKana={kana === 'both'} />}
      </div>

      <div className={cx(styles.foot, current === 'route' && styles.routeFoot)}>
        <Button block disabled={!ready || busy} loading={busy} onClick={() => void next()}>
          {t.common.continue}
        </Button>
      </div>
    </main>
  )
}

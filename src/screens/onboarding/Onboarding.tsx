import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { Button, Cat, Icon, Jp, type IconName } from '@/components/ui'
import { KANA_STAGE_PATH } from '@/domain/kanaGate'
import { TOP_LEVEL } from '@/domain/city'
import { SUGGESTED_GOAL } from '@/domain/focus'
import type { DailyGoal } from '@/domain/goals'
import { cx } from '@/lib/cx'
import { progressService } from '@/services'
import type { KanaKnowledge, Reason } from '@/services/types'
import { t } from '@/strings'
import { FLOW_STEPS, FlowHero } from './FlowHero'
import { RouteMap } from './RouteMap'
import styles from './Onboarding.module.css'

const reasons: { value: Reason; icon: IconName }[] = [
  { value: 'budaya', icon: 'star' },
  { value: 'kerja', icon: 'briefcase' },
  { value: 'studi', icon: 'book' },
  { value: 'penasaran', icon: 'eye' },
]
const titles = {
  reason: t.onboarding.reasonTitle,
  goal: t.onboarding.goalTitle,
  kana: t.onboarding.kanaTitle,
  route: t.onboarding.routeTitle,
}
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

  const picked = [reason, goal, kana][step] !== null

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
      <FlowHero
        step={FLOW_STEPS - steps.length + step + 1}
        onBack={() => (step === 0 ? navigate('/kenalan') : setStep(step - 1))}
        title={titles[current ?? 'reason']}
        note={current === 'route' ? t.onboarding.jlpt(TOP_LEVEL) : undefined}
      >
        <Cat
          mood={current === 'route' ? 'happy' : 'idle'}
          expression={current !== 'route' && picked ? 'happy' : undefined}
          size="var(--flow-cat)"
          tight
          label=""
        />
      </FlowHero>

      <div
        className={styles.body}
        role={current === 'route' ? undefined : 'radiogroup'}
        aria-labelledby="judul-langkah"
        data-step={current}
      >
        {current === 'reason' && (
          <>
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
            {kanaOptions.map((item) => (
              <Option
                key={item.value}
                selected={kana === item.value}
                onSelect={() => setKana(item.value)}
                icon={<Jp>{item.glyph}</Jp>}
                title={t.onboarding.kana[item.value]}
              />
            ))}
          </>
        )}
        {current === 'route' && <RouteMap skipKana={kana === 'both'} />}
      </div>

      <div className={styles.foot}>
        <Button block disabled={!ready || busy} loading={busy} onClick={() => void next()}>
          {t.common.continue}
        </Button>
      </div>
    </main>
  )
}

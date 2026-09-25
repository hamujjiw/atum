import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react'
import { cx } from '@/lib/cx'
import { t } from '@/strings/id'
import { Icon } from './Icon'
import styles from './ChoiceButton.module.css'

export type ChoiceState = 'idle' | 'selected' | 'correct' | 'wrong' | 'disabled'

interface ChoiceButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  state?: ChoiceState
  shortcut?: number
  align?: 'start' | 'center'
  lang?: string
  children: ReactNode
  ref?: Ref<HTMLButtonElement>
}

export function ChoiceButton({
  state = 'idle',
  shortcut,
  align = 'start',
  lang,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}: ChoiceButtonProps) {
  const checked = state === 'correct' || state === 'wrong' || state === 'disabled'

  return (
    <button
      type={type}
      className={cx(styles.choice, styles[align], styles[state], className)}
      aria-pressed={checked ? undefined : state === 'selected'}
      disabled={checked || disabled}
      {...rest}
    >
      {shortcut !== undefined && (
        <span className={styles.shortcut} aria-hidden="true">
          {shortcut}
        </span>
      )}
      <span className={styles.label} lang={lang}>
        {children}
      </span>
      {state === 'correct' && (
        <>
          <Icon name="check" className={styles.statusIcon} strokeWidth={3} />
          <span className="sr-only">{t.feedback.choiceCorrect}</span>
        </>
      )}
      {state === 'wrong' && (
        <>
          <Icon name="close" className={styles.statusIcon} strokeWidth={3} />
          <span className="sr-only">{t.feedback.choiceWrong}</span>
        </>
      )}
    </button>
  )
}

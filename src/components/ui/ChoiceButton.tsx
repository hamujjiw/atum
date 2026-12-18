import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import { Icon } from './Icon'
import styles from './ChoiceButton.module.css'

export type ChoiceState = 'idle' | 'selected' | 'correct' | 'wrong' | 'disabled'

interface ChoiceButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  state?: ChoiceState
  shortcut?: number
  align?: 'start' | 'center'
  lang?: string
  /** Tetap terima klik saat `checked` memakai `aria-disabled` (mis. tutup umpan salah lebih awal di kilat). */
  keepEnabled?: boolean
  children: ReactNode
  ref?: Ref<HTMLButtonElement>
}

export function ChoiceButton({
  state = 'idle',
  shortcut,
  align = 'start',
  lang,
  keepEnabled = false,
  className,
  children,
  disabled,
  onKeyDown,
  type = 'button',
  ...rest
}: ChoiceButtonProps) {
  const checked = state === 'correct' || state === 'wrong' || state === 'disabled'
  const softDisabled = checked && keepEnabled && !disabled

  return (
    <button
      type={type}
      className={cx(styles.choice, styles[align], styles[state], className)}
      aria-pressed={checked ? undefined : state === 'selected'}
      aria-disabled={softDisabled || undefined}
      disabled={Boolean(disabled) || (checked && !keepEnabled)}
      aria-keyshortcuts={shortcut !== undefined ? String(shortcut) : undefined}
      onKeyDown={(event) => {
        if (softDisabled && event.repeat && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault()
          return
        }
        onKeyDown?.(event)
      }}
      {...rest}
    >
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

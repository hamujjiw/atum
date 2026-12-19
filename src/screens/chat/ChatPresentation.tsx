import { useId, type ComponentPropsWithRef, type ReactNode } from 'react'
import { pendingKanaPreview } from '@/hooks/useKanaInput'
import exerciseStyles from '@/components/exercises/Exercises.module.css'
import type { SceneId } from '@/domain/scene'
import { cx } from '@/lib/cx'
import styles from './Chat.module.css'
import { sceneUrl } from './scenes'

export function ChatStage({
  scene,
  label,
  className,
  controls,
  children,
}: {
  scene: SceneId
  label: string
  className?: string
  controls: ReactNode
  children: ReactNode
}) {
  return (
    <>
      <header className={styles.topBar}>{controls}</header>
      <section className={cx(styles.stage, className)} aria-label={label}>
        <img key={scene} className={styles.scene} src={sceneUrl(scene)} alt="" />
        {children}
      </section>
    </>
  )
}

export function ChatBubble({
  side,
  className,
  ...props
}: ComponentPropsWithRef<'div'> & { side: 'them' | 'me' }) {
  return (
    <div
      className={cx(side === 'them' ? styles.bubbleThem : styles.bubbleMe, className)}
      {...props}
    />
  )
}

export function ChatSituation({ children }: { children: ReactNode }) {
  return <p className={styles.situation}>{children}</p>
}

export function ChatTypingField({
  label,
  hint,
  ...props
}: Omit<ComponentPropsWithRef<'input'>, 'id' | 'className'> & { label: string; hint: string }) {
  const id = useId()
  const help = `${id}-help`
  const preview =
    typeof props.value === 'string' && !props.disabled && !props.readOnly
      ? pendingKanaPreview(props.value, false, { preserveKana: true })
      : null
  return (
    <div className={exerciseStyles.typeField}>
      <label htmlFor={id} className={exerciseStyles.typeLabel}>
        {label}
      </label>
      <input
        id={id}
        aria-describedby={help}
        className={exerciseStyles.typeInput}
        lang="ja"
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="send"
        {...props}
      />
      {preview && (
        <div className={exerciseStyles.chipRow}>
          <span
            className={exerciseStyles.kanaPreview}
            lang="ja"
            aria-live="polite"
            data-kana-preview
          >
            <span aria-hidden="true">→</span> {preview}
          </span>
        </div>
      )}
      <span id={help} className="sr-only">
        {hint}
      </span>
    </div>
  )
}

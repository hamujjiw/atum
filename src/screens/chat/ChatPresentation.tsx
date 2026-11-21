import { useId, type ComponentPropsWithRef, type ReactNode } from 'react'
import exerciseStyles from '@/components/exercises/Exercises.module.css'
import { Icon } from '@/components/ui'
import type { SceneId } from '@/domain/scene'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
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
    <section className={cx(styles.stage, className)} aria-label={label}>
      <img key={scene} className={styles.scene} src={sceneUrl(scene)} alt="" />
      <div className={styles.topBar}>{controls}</div>
      {children}
    </section>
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
  return (
    <p className={styles.situation}>
      <span className={styles.situationLabel}>
        <Icon name="info" size={16} strokeWidth={2.6} />
        {t.chat.situation}
      </span>
      {children}
    </p>
  )
}

export function ChatTypingField({
  label,
  hint,
  ...props
}: Omit<ComponentPropsWithRef<'input'>, 'id' | 'className'> & { label: string; hint: string }) {
  const id = useId()
  const help = `${id}-help`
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
      <span id={help} className={exerciseStyles.muted}>
        {hint}
      </span>
    </div>
  )
}

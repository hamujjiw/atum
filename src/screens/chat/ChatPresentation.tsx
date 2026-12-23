import { useId, useRef, type ComponentPropsWithRef, type ReactNode } from 'react'
import { KanaScriptToggle } from '@/components/exercises/KanaScriptToggle'
import { pendingKanaPreview, useTypeToFocus, type KanaScriptMode } from '@/hooks/useKanaInput'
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
  scriptMode,
  onScriptModeChange,
  preview: explicitPreview,
  ref,
  ...props
}: Omit<ComponentPropsWithRef<'input'>, 'id' | 'className'> & {
  label: string
  hint: string
  scriptMode?: KanaScriptMode
  onScriptModeChange?: (mode: KanaScriptMode) => void
  preview?: string | null
}) {
  const id = useId()
  const help = `${id}-help`
  const innerRef = useRef<HTMLInputElement>(null)
  const setInputRef = (node: HTMLInputElement | null) => {
    innerRef.current = node
    if (typeof ref === 'function') ref(node)
    else if (ref) ref.current = node
  }
  const active = !props.disabled && !props.readOnly
  useTypeToFocus(innerRef, active)
  const preview =
    explicitPreview !== undefined
      ? explicitPreview
      : typeof props.value === 'string' && active
        ? pendingKanaPreview(props.value, scriptMode === 'kata', { preserveKana: true })
        : null
  const showToggle = Boolean(scriptMode && onScriptModeChange && active)
  return (
    <div className={exerciseStyles.typeField}>
      <label htmlFor={id} className={exerciseStyles.typeLabel}>
        {label}
      </label>
      <input
        ref={setInputRef}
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
      {(preview || showToggle) && (
        <div
          className={
            showToggle
              ? `${exerciseStyles.chipRow} ${exerciseStyles.chipRowSplit}`
              : exerciseStyles.chipRow
          }
        >
          {preview && (
            <span
              className={exerciseStyles.kanaPreview}
              lang="ja"
              aria-live="polite"
              data-kana-preview
            >
              <span aria-hidden="true">→</span> {preview}
            </span>
          )}
          {showToggle && scriptMode && onScriptModeChange && (
            <KanaScriptToggle
              mode={scriptMode}
              onChange={onScriptModeChange}
              inputRef={innerRef}
              className={exerciseStyles.kanaToggleRight}
            />
          )}
        </div>
      )}
      <span id={help} className="sr-only">
        {hint}
      </span>
    </div>
  )
}

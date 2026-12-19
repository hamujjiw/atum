import type { RefObject } from 'react'
import type { KanaScriptMode } from '@/hooks/useKanaInput'
import { t } from '@/strings'
import styles from './KanaScriptToggle.module.css'

interface KanaScriptToggleProps {
  mode: KanaScriptMode
  onChange: (mode: KanaScriptMode) => void
  inputRef?: RefObject<HTMLInputElement | null>
  className?: string
}

/**
 * Sakelar kecil hiragana (`あ`) / katakana (`ア`) di samping petunjuk ketik soal kalimat bebas.
 * Menjaga fokus kolom input saat disentuh/diklik agar keyboard HP tidak menutup di tengah kalimat.
 */
export function KanaScriptToggle({ mode, onChange, inputRef, className }: KanaScriptToggleProps) {
  const select = (next: KanaScriptMode, pointerClick: boolean) => {
    onChange(next)
    if (pointerClick) inputRef?.current?.focus({ preventScroll: true })
  }

  return (
    <div
      className={className ? `${styles.group} ${className}` : styles.group}
      role="group"
      aria-label={t.questions.kanaScriptLabel}
      data-kana-toggle
    >
      <button
        type="button"
        className={styles.option}
        lang="ja"
        aria-label={t.questions.kanaHira}
        aria-pressed={mode === 'hira'}
        title={t.questions.kanaHira}
        onMouseDown={(event) => event.preventDefault()}
        onClick={(event) => select('hira', event.detail > 0)}
      >
        あ
      </button>
      <button
        type="button"
        className={styles.option}
        lang="ja"
        aria-label={t.questions.kanaKata}
        aria-pressed={mode === 'kata'}
        title={t.questions.kanaKata}
        onMouseDown={(event) => event.preventDefault()}
        onClick={(event) => select('kata', event.detail > 0)}
      >
        ア
      </button>
    </div>
  )
}

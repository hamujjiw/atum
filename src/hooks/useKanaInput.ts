import {
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type CompositionEvent,
  type FocusEvent,
} from 'react'
import { toKana } from '@/domain/romaji'

export type KanaScriptMode = 'hira' | 'kata'

const HAS_LATIN = /[a-z]/i
const HAS_KANA = /[\p{Script=Hiragana}\p{Script=Katakana}]/u

/**
 * Pratinjau kana langsung saat huruf Latin masih tertahan komposisi keyboard HP (mis. Gboard atau Samsung
 * Keyboard yang menjaga komposisi sepanjang kata Latin) atau saat `n` akhir menunggu diperiksa.
 */
export function pendingKanaPreview(
  value: string,
  katakana = false,
  options: { preserveKana?: boolean } = {},
): string | null {
  if (!HAS_LATIN.test(value)) return null
  const converted = toKana(value, { ...options, final: true, katakana })
  if (converted === value || !HAS_KANA.test(converted)) return null
  return converted
}

export function useKanaInput(
  onChange: (value: string) => void,
  katakana = false,
  options: { preserveKana?: boolean; composingRef?: { current: boolean } } = {},
) {
  const internalComposing = useRef(false)
  const composing = options.composingRef ?? internalComposing
  const selection = useRef<{
    input: HTMLInputElement
    start: number
    end: number
    direction: 'forward' | 'backward' | 'none'
  } | null>(null)

  useLayoutEffect(() => {
    const pending = selection.current
    if (!pending) return
    pending.input.setSelectionRange(pending.start, pending.end, pending.direction)
    selection.current = null
  })

  const convert = (input: HTMLInputElement) => {
    const raw = input.value
    const kana = (text: string) => toKana(text, { ...options, katakana })
    selection.current = {
      input,
      start: kana(raw.slice(0, input.selectionStart ?? raw.length)).length,
      end: kana(raw.slice(0, input.selectionEnd ?? raw.length)).length,
      direction: input.selectionDirection ?? 'none',
    }
    onChange(kana(raw))
  }

  return {
    onCompositionStart: () => {
      composing.current = true
      selection.current = null
    },
    onCompositionEnd: (event: CompositionEvent<HTMLInputElement>) => {
      composing.current = false
      convert(event.currentTarget)
    },
    onBlur: (event: FocusEvent<HTMLInputElement>) => {
      // Beberapa WebView Android tidak selalu mengirim compositionend saat fokus berpindah; bersihkan statusnya
      // dan ubah sisa romaji tanpa memanggil setSelectionRange pada kolom yang sudah kehilangan fokus.
      composing.current = false
      selection.current = null
      const raw = event.currentTarget.value
      const next = toKana(raw, { ...options, katakana })
      if (next !== raw) onChange(next)
    },
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      if (composing.current) onChange(event.currentTarget.value)
      else convert(event.currentTarget)
    },
  }
}

/**
 * Input romaji dengan sakelar hiragana/katakana untuk soal kalimat bebas: huruf yang sudah diketik
 * dipertahankan saat berganti mode (`preserveKana`), sisa romaji akhir (mis. `n`) difinalkan dulu
 * dengan mode sebelumnya sebelum berpindah, dan mode kembali ke hiragana saat `resetKey` berganti.
 */
export function useMixedKanaInput(
  value: string,
  onChange: (value: string) => void,
  options: {
    fixedScript?: KanaScriptMode
    resetKey?: string | number
    mode?: KanaScriptMode
    onModeChange?: (mode: KanaScriptMode) => void
  } = {},
) {
  const { fixedScript, resetKey, mode: controlledMode, onModeChange } = options
  const [picked, setPicked] = useState<{
    key: string | number | undefined
    mode: KanaScriptMode
  }>({ key: resetKey, mode: 'hira' })
  const composingRef = useRef(false)
  const mode: KanaScriptMode =
    fixedScript ?? controlledMode ?? (picked.key === resetKey ? picked.mode : 'hira')
  const katakana = mode === 'kata'
  const preserveKana = !fixedScript
  const inputProps = useKanaInput(onChange, katakana, { preserveKana, composingRef })
  const preview = pendingKanaPreview(value, katakana, { preserveKana })

  const setMode = (next: KanaScriptMode) => {
    if (fixedScript || next === mode) return
    composingRef.current = false
    const finalized = toKana(value, { final: true, katakana, preserveKana: true })
    if (finalized !== value) onChange(finalized)
    if (onModeChange) onModeChange(next)
    else setPicked({ key: resetKey, mode: next })
  }

  return {
    mode,
    setMode,
    katakana,
    canSwitch: !fixedScript,
    inputProps,
    preview,
  }
}

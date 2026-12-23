import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type CompositionEvent,
  type FocusEvent,
  type RefObject,
} from 'react'
import { halfWidthLatin, toKana } from '@/domain/romaji'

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
  const latin = halfWidthLatin(value)
  if (!HAS_LATIN.test(latin)) return null
  const converted = toKana(value, { ...options, final: true, katakana })
  if (converted === latin || !HAS_KANA.test(converted)) return null
  return converted
}

const TYPED_KEY = /^[\p{L}'-]$/u

/**
 * Di laptop, mengklik tombol suara atau area kosong melepas kursor dari kolom jawaban sehingga ketikan hilang.
 * Tombol huruf pertama mengembalikan kursor, dan hurufnya tetap masuk ke kolom.
 */
export function useTypeToFocus(input: RefObject<HTMLInputElement | null>, active = true) {
  useEffect(() => {
    if (!active) return
    const onKey = (event: KeyboardEvent) => {
      const field = input.current
      if (!field || field.readOnly || field.disabled || event.defaultPrevented) return
      if (event.ctrlKey || event.metaKey || event.altKey) return
      if (!TYPED_KEY.test(event.key) && event.key !== 'Backspace' && event.keyCode !== 229) return
      const target = event.target as HTMLElement | null
      if (target?.isContentEditable || target?.closest('input, textarea, select')) return
      if (document.querySelector('dialog[open]')) return
      field.focus({ preventScroll: true })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [input, active])
}

export function useKanaInput(
  onChange: (value: string) => void,
  katakana = false,
  options: { preserveKana?: boolean; composingRef?: { current: boolean } } = {},
) {
  const internalComposing = useRef(false)
  const composing = options.composingRef ?? internalComposing
  /** Teks yang sedang dipegang keyboard HP; `held` bila teks itu sudah diubah jadi kana di tengah komposisi. */
  const composed = useRef('')
  const held = useRef('')
  const repeated = useRef('')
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

  const kana = (text: string) => toKana(text, { ...options, katakana })

  /**
   * Keyboard yang belum tahu komposisinya diputus mengirim ulang huruf yang sudah jadi kana: "de" jadi で, lalu
   * "desu" datang utuh dan terbaca でdesu. Huruf ulangan itu dibuang.
   */
  const withoutRepeat = (raw: string, caret: number) => {
    const repeat = repeated.current
    repeated.current = ''
    const at = caret - composed.current.length
    return repeat && at >= 0 && raw.startsWith(repeat, at)
      ? { raw: raw.slice(0, at) + raw.slice(at + repeat.length), caret: caret - repeat.length }
      : { raw, caret }
  }

  const convert = (input: HTMLInputElement) => {
    const { raw, caret } = withoutRepeat(input.value, input.selectionStart ?? input.value.length)
    const next = kana(raw)
    // Kursor hanya dipasang ulang kalau teksnya berubah: memindahkannya tanpa perlu membuat sebagian keyboard HP
    // mengirim ulang huruf yang baru diketik ("d" lalu "de" jadi "dde").
    if (next !== input.value) {
      const length = (input.selectionEnd ?? caret) - (input.selectionStart ?? caret)
      selection.current = {
        input,
        start: kana(raw.slice(0, caret)).length,
        end: kana(raw.slice(0, caret + length)).length,
        direction: input.selectionDirection ?? 'none',
      }
    }
    onChange(next)
  }

  return {
    /** Panggil saat aksara diganti di tengah komposisi; `changed` bila teksnya ikut berubah jadi kana. */
    interrupt: (changed: boolean) => {
      if (composing.current && changed) held.current = composed.current
      composing.current = false
      selection.current = null
    },
    inputProps: {
      onCompositionStart: () => {
        composing.current = true
        composed.current = ''
        repeated.current = ''
        selection.current = null
      },
      onCompositionUpdate: (event: CompositionEvent<HTMLInputElement>) => {
        const data = event.data
        // Komposisi baru selalu mulai dari satu huruf; yang langsung berisi huruf lama adalah kiriman ulang.
        if (held.current && data.length > 1 && data.startsWith(held.current))
          repeated.current = held.current
        if (data) held.current = ''
        composed.current = data
      },
      onCompositionEnd: (event: CompositionEvent<HTMLInputElement>) => {
        composing.current = false
        composed.current = event.data
        convert(event.currentTarget)
      },
      onBlur: (event: FocusEvent<HTMLInputElement>) => {
        // Beberapa WebView Android tidak selalu mengirim compositionend saat fokus berpindah; bersihkan statusnya
        // dan ubah sisa romaji tanpa memanggil setSelectionRange pada kolom yang sudah kehilangan fokus.
        const input = event.currentTarget
        const { raw } = withoutRepeat(input.value, input.selectionStart ?? input.value.length)
        const next = kana(raw)
        if (composing.current && next !== input.value) held.current = composed.current
        composing.current = false
        selection.current = null
        if (next !== input.value) onChange(next)
      },
      onChange: (event: ChangeEvent<HTMLInputElement>) => {
        const native = event.nativeEvent as Partial<InputEvent>
        if (composing.current || native.isComposing) onChange(event.currentTarget.value)
        else convert(event.currentTarget)
      },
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
  const { interrupt, inputProps } = useKanaInput(onChange, katakana, { preserveKana, composingRef })
  const preview = pendingKanaPreview(value, katakana, { preserveKana })

  const setMode = (next: KanaScriptMode) => {
    if (fixedScript || next === mode) return
    const finalized = toKana(value, { final: true, katakana, preserveKana: true })
    interrupt(finalized !== value)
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

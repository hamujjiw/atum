import {
  useEffect,
  useLayoutEffect,
  useReducer,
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

/** Huruf Latin yang diketik berurutan, yang mungkin masih dipegang keyboard HP walau di kolom sudah jadi kana. */
interface TypedRun {
  input: HTMLInputElement
  value: string
  /** Isi kolom sesudah diubah jadi kana. */
  shown: string
  letters: string
  /** Huruf sebelum kiriman terakhir. */
  before: string
  /** Letak di kolom: awal ketikan, awal kiriman terakhir, dan ujungnya. */
  start: number
  at: number
  end: number
  /** Keyboardnya sudah ketahuan mengirim ulang. */
  repeats: boolean
  /** Ada yang dihapus, jadi kana di kolom tidak lagi sepadan dengan `letters`. */
  deleted: boolean
}

export function useKanaInput(
  onChange: (value: string) => void,
  katakana = false,
  options: { preserveKana?: boolean; composingRef?: { current: boolean } } = {},
) {
  const internalComposing = useRef(false)
  const composing = options.composingRef ?? internalComposing
  const run = useRef<TypedRun | null>(null)
  const [, refresh] = useReducer((count: number) => count + 1, 0)
  const selection = useRef<{
    input: HTMLInputElement
    start: number
    end: number
    direction: 'forward' | 'backward' | 'none'
  } | null>(null)

  useLayoutEffect(() => {
    const pending = selection.current
    if (pending) pending.input.setSelectionRange(pending.start, pending.end, pending.direction)
    selection.current = null
    // Hasil ketikan sendiri menggeser ujungnya; teks yang diganti dari luar memutus ketikannya.
    const typed = run.current
    if (!typed || typed.input.value === typed.value) return
    if (!typed.input.value || typed.input.value !== typed.shown) {
      run.current = null
      return
    }
    typed.value = typed.shown
    typed.end = typed.input.selectionStart ?? typed.value.length
  })

  const kana = (text: string) => toKana(text, { ...options, katakana })

  /**
   * Sebagian keyboard HP mengirim ulang kata yang sedang diketik alih-alih mengganti yang sudah masuk: "d" lalu "de"
   * terbaca "dde", dan で lalu "desu" terbaca でdesu. Huruf ulangan itu dibuang. Ketikan biasa selalu datang satu
   * huruf, atau mengganti huruf sebelumnya di tempat yang sama, jadi tidak pernah dianggap ulangan.
   */
  const readTyping = (input: HTMLInputElement, { data, inputType }: Partial<InputEvent>) => {
    const raw = input.value
    const caret = input.selectionStart ?? raw.length
    const letters = halfWidthLatin(data ?? '').toLowerCase()
    const at = caret - letters.length
    const last = run.current?.input === input ? run.current : null
    run.current = null
    if (inputType === 'deleteContentBackward' && last && caret > last.start && caret <= last.end) {
      const kept = last.letters.slice(0, -1)
      run.current = {
        ...last,
        value: raw,
        letters: kept,
        before: kept,
        at: caret,
        end: caret,
        deleted: true,
      }
    }
    if (!/^[a-z'-]+$/.test(letters) || at < 0) return { raw, caret, repeated: false }

    const after = last !== null && at === last.end
    const grown =
      after &&
      letters.length > 1 &&
      letters.startsWith(last.letters) &&
      (letters.length > last.letters.length || last.repeats)
    const shrunk = after && last.repeats && letters === last.letters.slice(0, -1)
    if (grown || shrunk) {
      const rewrite = shrunk || last.deleted
      const from = rewrite ? last.start : at
      const added = rewrite ? letters : raw.slice(at + last.letters.length, caret)
      const value = raw.slice(0, from) + added + raw.slice(caret)
      const end = from + added.length
      run.current = {
        input,
        value,
        shown: value,
        letters,
        before: rewrite ? '' : last.letters,
        start: last.start,
        at: from,
        end,
        repeats: true,
        deleted: false,
      }
      return { raw: value, caret: end, repeated: true }
    }
    const same = last !== null && at === last.at
    const before = after ? last.letters : same ? last.before : ''
    run.current = {
      input,
      value: raw,
      shown: raw,
      letters: before + letters,
      before,
      start: after || same ? last.start : at,
      at,
      end: caret,
      repeats: (after || same) && last.repeats,
      deleted: (after || same) && last.deleted,
    }
    return { raw, caret, repeated: false }
  }

  const convert = (
    input: HTMLInputElement,
    raw = input.value,
    caret = input.selectionStart ?? input.value.length,
  ) => {
    const next = kana(raw)
    if (run.current) run.current.shown = next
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
    /** Panggil saat aksara diganti di tengah komposisi. */
    interrupt: (next: string) => {
      composing.current = false
      if (run.current) run.current.shown = next
      selection.current = null
    },
    inputProps: {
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
        const { value } = event.currentTarget
        const next = kana(value)
        composing.current = false
        selection.current = null
        if (run.current) run.current.shown = next
        if (next !== value) onChange(next)
      },
      onChange: (event: ChangeEvent<HTMLInputElement>) => {
        const input = event.currentTarget
        const native = event.nativeEvent as Partial<InputEvent>
        const { raw, caret, repeated } = readTyping(input, native)
        // Membuang ulangan memutus komposisi browser tanpa compositionend.
        if (repeated) {
          composing.current = false
          // Isinya bisa kembali sama persis, dan kursornya tetap harus dipasang ulang.
          refresh()
        }
        if (!repeated && (composing.current || native.isComposing)) onChange(raw)
        else convert(input, raw, caret)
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
    interrupt(finalized)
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

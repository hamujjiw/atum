import {
  useLayoutEffect,
  useRef,
  type ChangeEvent,
  type CompositionEvent,
  type FocusEvent,
} from 'react'
import { toKana } from '@/domain/romaji'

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
  options: { preserveKana?: boolean } = {},
) {
  const composing = useRef(false)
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

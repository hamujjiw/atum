import { useLayoutEffect, useRef, type ChangeEvent, type CompositionEvent } from 'react'
import { toKana } from '@/domain/romaji'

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
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      if (composing.current) onChange(event.currentTarget.value)
      else convert(event.currentTarget)
    },
  }
}

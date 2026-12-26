import { HintText } from '@/components/exercises/HintText'
import { useSentenceFit, useViewport } from '@/hooks/useLayoutScale'

/** Jawaban benar di lembar umpan balik: satu baris kalau muat, ukuran dari lebar kotak jawabannya (Pedoman bagian 4a). */
export function FeedbackAnswer({ text, marked }: { text: string; marked?: ReadonlySet<number> }) {
  const { column } = useViewport()
  const fit = useSentenceFit(text, column - 32 - 28, [20, 18, 16])
  return (
    <HintText
      text={text}
      hints={false}
      size={fit.size}
      balance={fit.lines > 1}
      lines={fit.lines}
      marked={marked}
    />
  )
}

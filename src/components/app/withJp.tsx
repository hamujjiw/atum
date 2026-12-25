import { Jp } from '@/components/ui'

const JP_RUN = /([\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}ー〜]+)/u

export function withJp(text: string) {
  return text.split(JP_RUN).map((part, index) => (index % 2 ? <Jp key={index}>{part}</Jp> : part))
}

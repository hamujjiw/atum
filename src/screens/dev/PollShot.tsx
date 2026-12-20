import { PollScreen } from '@/components/app/PollScreen'

/** Pratinjau layar polling tanpa gerbang (screenshot dan tes tata letak). Jawaban tidak dikirim ke server. */
export function PollShot() {
  return <PollScreen account="pratinjau" onDone={() => window.location.assign('/_polling')} />
}

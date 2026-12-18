import type { ReactNode } from 'react'
import { HintText } from '@/components/exercises/HintText'
import { FeedbackAnswer } from '@/components/player/FeedbackAnswer'
import playerStyles from '@/components/player/Player.module.css'
import { Jp } from '@/components/ui'
import { mixedParts } from '@/domain/exerciseAudio'
import { hasKanji } from '@/domain/hints'
import { t } from '@/strings'

export function ticketWriteDetail(
  reason: string | undefined,
  model: string | undefined,
): ReactNode {
  if (!reason && !model) return undefined
  return (
    <>
      {reason && (
        <p>
          {mixedParts(reason).map((part, index) =>
            part.jp ? (
              hasKanji(part.text) ? (
                <HintText key={index} text={part.text} hints={false} />
              ) : (
                <Jp key={index}>{part.text}</Jp>
              )
            ) : (
              part.text
            ),
          )}
        </p>
      )}
      {model && (
        <>
          <span>{t.feedback.correctAnswer}</span>
          <div className={playerStyles.fbAnswer}>
            <FeedbackAnswer text={model} />
          </div>
        </>
      )}
    </>
  )
}

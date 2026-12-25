import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { Button, Modal } from '@/components/ui'
import type { LetterScript } from '@/domain/letters'
import { useGuestGate } from '@/hooks/useGuestGate'
import { useLetterOffer } from '@/hooks/useLetters'
import { reducedMotion } from '@/lib/motion'
import { overlayOpen, POPUP_TURN_MS, popupTurnTaken, takePopupTurn } from '@/lib/popupTurn'
import { progressService } from '@/services'
import { t } from '@/strings'
import { Envelope } from '../letter/Envelope'
import { LetterFlow } from '../letter/LetterFlow'
import letter from '../letter/Letter.module.css'
import { postponedLetters as postponed } from './letterOfferState'
import styles from './Home.module.css'

/** Jeda setelah peta tampil, supaya pop-up terasa muncul, bukan bagian dari halaman. */
const POP_DELAY_MS = 600
/** Segel lepas, tutup berbalik, kertas naik, lalu amplop memudar (Envelope.module.css). */
const OPEN_MS = 1100

type Stage = 'offer' | 'opening' | 'reading'

/**
 * Pop-up surat baru di Belajar, muncul saat peta tenang. Nanti saja menundanya.
 */
export function LetterOffer({ ready }: { ready: boolean }) {
  const offer = useLetterOffer()
  const navigate = useNavigate()
  const { blocked: guestBlocked, go, prompt: guestPrompt } = useGuestGate()
  const [shown, setShown] = useState(false)
  const [stage, setStage] = useState<Stage>('offer')
  // Surat yang sedang dibuka tetap dipegang di sini: begitu `openLetter` dipanggil, tawarannya hilang.
  const [current, setCurrent] = useState<LetterScript | null>(null)
  const timer = useRef(0)
  const pending = offer !== null && !postponed.has(offer.id)

  useEffect(() => {
    if (!ready || !pending || current || shown) return
    let retry = 0
    const offerWhenClear = () => {
      window.clearTimeout(retry)
      if (overlayOpen()) return
      if (popupTurnTaken()) {
        retry = window.setTimeout(offerWhenClear, POPUP_TURN_MS)
        return
      }
      observer.disconnect()
      takePopupTurn()
      setShown(true)
    }
    const observer = new MutationObserver(offerWhenClear)
    const id = window.setTimeout(
      () => {
        observer.observe(document.body, {
          subtree: true,
          childList: true,
          attributes: true,
          attributeFilter: ['open', 'data-overlay-open'],
        })
        offerWhenClear()
      },
      reducedMotion() ? 0 : POP_DELAY_MS,
    )
    return () => {
      window.clearTimeout(id)
      window.clearTimeout(retry)
      observer.disconnect()
    }
  }, [ready, pending, current, shown])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const target = current ?? offer
  if (!target) return guestPrompt

  const name = target.sender === 'bersama' ? t.letters.together : t.mascots[target.sender].name
  const place = t.letters.places[target.place] ?? target.place

  const later = () => {
    if (!offer) return
    postponed.add(offer.id)
    setShown(false)
  }

  const open = () => {
    if (!offer || stage !== 'offer') return
    if (guestBlocked) {
      postponed.add(offer.id)
      setShown(false)
      go(`/surat/${offer.id}`)
      return
    }
    setCurrent(offer)
    void progressService.openLetter(offer.id)
    if (reducedMotion()) {
      setStage('reading')
      return
    }
    setStage('opening')
    timer.current = window.setTimeout(() => setStage('reading'), OPEN_MS)
  }

  const finish = () => {
    setCurrent(null)
    setShown(false)
    setStage('offer')
  }

  if (stage === 'reading' && current) {
    return (
      <div className={letter.overlay} data-overlay-open="">
        <LetterFlow
          letter={current}
          entrance="unfold"
          onClose={finish}
          onFinish={(rewards) => {
            finish()
            navigate('/belajar', { state: { rewards } })
          }}
        />
      </div>
    )
  }

  return (
    <>
      <Modal
        open={shown && ready && (pending || current !== null)}
        onClose={stage === 'offer' ? later : undefined}
        showClose={false}
        className={styles.letterPop}
        title={t.letters.from(name)}
        illustration={
          <button
            type="button"
            className={styles.envelopeButton}
            // Pintasan untuk ketukan; pembaca layar memakai tombol Buka surat di bawahnya.
            aria-hidden="true"
            tabIndex={-1}
            onClick={open}
          >
            <Envelope
              sender={target.sender}
              place={target.place}
              opening={stage === 'opening'}
              float={stage === 'offer'}
            />
          </button>
        }
        actions={
          <>
            <Button block variant="primary" onClick={open} disabled={stage !== 'offer'}>
              {t.letters.open}
            </Button>
            <Button block variant="ghost" onClick={later} disabled={stage !== 'offer'}>
              {t.letters.later}
            </Button>
          </>
        }
      >
        <p className={styles.letterKicker}>{t.letters.sentFrom(place)}</p>
      </Modal>
      {guestPrompt}
    </>
  )
}

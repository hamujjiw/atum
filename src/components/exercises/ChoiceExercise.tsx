import {
  Fragment,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { ChoiceButton, Jp, type ChoiceState } from '@/components/ui'
import type { ChoiceQuestion, ChoiceQuestionL03, Item } from '@/domain/content'
import {
  isJapaneseChoice,
  mixedParts,
  resolveChoiceAutoAudio,
  resolveChoiceClickAudio,
} from '@/domain/exerciseAudio'
import { dialogLines, isDialog } from '@/domain/dialog'
import { fillDictionary } from '@/domain/fillReading'
import { kanjiMeaningPrompt } from '@/domain/kanjiMeaningAudio'
import { JP_TOKEN } from '@/domain/layoutScale'
import { shuffle } from '@/domain/shuffle'
import { useChoiceSize, useChoiceSizes, useSentenceFit, useViewport } from '@/hooks/useLayoutScale'
import { useAid } from '@/hooks/useReadingAid'
import { SpeakerCat } from './Speech'
import { cx } from '@/lib/cx'
import { audioService } from '@/services'
import { AUDIO_FAILED_EVENT, hasRecordedVoice } from '@/services/local/audioService'
import {
  displayGlossary,
  itemsById,
  kanaOfRomaji,
  kanaTexts,
  kanjiReadings,
  pictureOf,
} from '@/services/local/contentService'
import { t } from '@/strings'
import { HintText } from './HintText'
import { ListenButton } from './ListenButton'
import { Utterance } from './Utterance'
import { WordCard } from './WordCard'
import styles from './Exercises.module.css'
import player from '../player/Player.module.css'

interface ChoiceExerciseProps {
  question: ChoiceQuestion
  checked: boolean
  selected: string | null
  onSelect: (choice: string) => void
  /** Dipanggil saat pilihan yang sudah dinilai diketuk untuk menutup umpan balik lebih awal. */
  onDismiss?: () => void
  autoAudio: boolean
  muteChoiceAudio?: boolean
  hintIds?: string[]
  newIds?: string[]
  openIds?: string[]
  items?: Record<string, Item>
  intro?: ReactNode
}

const isJapanese = isJapaneseChoice

const isKanjiId = (id: string) => id.startsWith('kanji:') || id.startsWith('kanjiword:')
const isKanaId = (id: string) => id.startsWith('kana:')
const isKanjiWord = (question: ChoiceQuestion) =>
  question.items.some((id) => id.startsWith('kanjiword:'))

function meaningPrompt(question: ChoiceQuestionL03): { audio?: string; kana?: string | null } {
  if (question.sign || question.showAudio === false) return {}
  const { jp, audioText } = question.prompt
  const audio = audioText ?? jp
  if (isKanjiWord(question)) return { audio, kana: audioText }

  const item = itemsById[`kanji:${jp}`]
  if (!item || !question.items.includes(item.id)) return { audio }

  return kanjiMeaningPrompt(item, displayGlossary.get(jp)?.kana, hasRecordedVoice)
}
/**
 * Soal huruf tanpa suara: bunyinya ditulis dalam romaji, jawabannya huruf. Kata satu huruf (ご, に) tetap soal kata:
 * yang ditanyakan artinya, bukan bunyinya.
 */
const isKanaPick = (question: ChoiceQuestion) =>
  question.type === 'L04' &&
  question.choices.every((choice) => kanaTexts.has(choice)) &&
  !question.items.some((id) => id.startsWith('vocab:'))

function questionTitle(question: ChoiceQuestion): string {
  if (question.instruction) return question.instruction
  if (question.type === 'L10') {
    if (question.face === 'emoji') return t.questions.L10Emoji
    return question.fresh ? t.questions.L10New : t.questions.L10
  }
  if (question.type === 'L03' && question.sign) return t.questions.sign
  if (question.items.length > 0 && question.items.every(isKanjiId)) {
    if (question.type === 'L03')
      return isKanjiWord(question) || [...question.prompt.jp].length > 1
        ? t.questions.kanjiWord
        : t.questions.kanjiMeaning
    if (question.type === 'L04') {
      return question.reading ? t.questions.kanjiReading : t.questions.kanjiPick
    }
  }
  if (isKanaPick(question)) return t.questions.kanaPick
  if (question.type === 'L04' && question.layout === 'picture') {
    return t.questions.L04Picture(question.prompt.id)
  }
  if (question.type === 'L01' && !kanaTexts.has(question.prompt.jp)) return t.questions.L01Word
  if (question.type === 'L02') {
    if (question.choices.every((choice) => kanaTexts.has(choice))) return t.questions.L02
    return question.choices.some((choice) => /[。、？]/.test(choice))
      ? t.questions.L02Sentence
      : t.questions.L02Word
  }
  return t.questions[question.type]
}

export function ChoiceExercise({
  question,
  checked,
  selected,
  onSelect,
  onDismiss,
  autoAudio,
  muteChoiceAudio = false,
  hintIds = [],
  newIds = [],
  openIds = [],
  items = itemsById,
  intro,
}: ChoiceExerciseProps) {
  const { audio } = useAid()
  const choices = useMemo(() => shuffle(question.choices), [question])
  const isFill = question.type === 'L09'
  const fillGrid = isFill && choices.every((choice) => [...choice].length <= 7)
  const picture = question.type === 'L04' && question.layout === 'picture'
  const kanjiDrill = question.items.length > 0 && question.items.every(isKanjiId)
  const { audio: meaningAudio, kana: meaningKana } =
    question.type === 'L03' ? meaningPrompt(question) : {}
  // Soal huruf: hurufnya tidak dibacakan saat soal tampil, supaya tidak membocorkan jawaban. Bunyinya terdengar
  // saat pilihan diketuk, dan tidak diulang setelah Periksa.
  const kanaDrill = question.items.length > 0 && question.items.every(isKanaId)
  // Soal dengar huruf memutar klip huruf tunggal (pembicara `kana`), bukan klip kata.
  const letterAudio = question.type === 'L02' && kanaTexts.has(question.audioText)
  const kanaPick = !kanjiDrill && isKanaPick(question)
  const grid =
    kanaPick ||
    ((question.type === 'L01' || question.type === 'L02') &&
      choices.every(
        (choice) => kanaTexts.has(choice) || (!isJapanese(choice) && choice.length <= 4),
      )) ||
    (kanjiDrill && choices.every((choice) => [...choice].length === 1))
  const introducing = hintIds.length > 0
  const kanaGrid = grid && (question.type === 'L01' || question.type === 'L02' || kanaPick)
  // Ukuran huruf tiap pilihan dari jumlah hurufnya sendiri (Pedoman tata letak soal, bagian 4); kotaknya seragam.
  const { column } = useViewport()
  const jpChoices = choices.filter(
    (choice) => isJapanese(choice) && !(kanaGrid && kanaTexts.has(choice)),
  )
  const choiceSizeOf = useChoiceSizes(grid || fillGrid || picture ? 'card' : 'list', jpChoices)
  const promptSize = useChoiceSize('learn', question.type === 'L01' ? [question.prompt.jp] : [])
  const fillWidest = isFill
    ? choices.reduce((a, b) => ([...b].length > [...a].length ? b : a), question.answer)
    : ''
  const fillText = isFill ? question.prompt.before + fillWidest + question.prompt.after : ''
  // Kalimat isian memakai lebar penuh kolom dikurangi margin/padding rumpang (16 px) dengan batas bawah 18 px
  // (Pedoman bagian 4a) supaya kalimat tidak lebih kecil daripada pilihan jawabannya.
  const fillSize = useSentenceFit(fillText, column - 16, [22, 20, 18]).size
  // Rumpang bisa memotong kata berkanji (買っ dari 買って): potongannya dibaca dari kalimat utuh, bukan dari kanji tunggal.
  const fillWords = useMemo(
    () =>
      question.type === 'L09'
        ? fillDictionary(
            question.prompt.before,
            question.answer,
            question.prompt.after,
            displayGlossary,
            kanjiReadings,
          )
        : displayGlossary,
    [question],
  )
  // Arti kata baru terbuka di bawah kalimat soal, jadi pilihan perlu diberi jarak supaya tidak tertimpa.
  const roomy = question.type === 'L03' && openIds.length > 0
  const word =
    question.type === 'L10'
      ? (items[question.items[0] ?? ''] ?? itemsById[question.items[0] ?? ''])
      : undefined

  const [audioFailedFor, setAudioFailedFor] = useState<string | null>(null)
  const audioHint = question.type === 'L02' && audioFailedFor === question.id
  useEffect(() => {
    if (question.type !== 'L02') return
    const onFail = () => setAudioFailedFor(question.id)
    const offSpeak = audioService.onSpeakingChange(() => {
      if (audioService.isSpeaking()) setAudioFailedFor(null)
    })
    window.addEventListener(AUDIO_FAILED_EVENT, onFail)
    return () => {
      window.removeEventListener(AUDIO_FAILED_EVENT, onFail)
      offSpeak()
    }
  }, [question])

  // Suara otomatis diputar saat soal tampil saja. `introducing` bisa berubah sesaat sesudahnya, jadi dibaca
  // lewat ref supaya klip yang sama tidak terdengar dua kali.
  const autoState = useRef({ introducing, kanaDrill, word, letterAudio })
  useEffect(() => {
    autoState.current = { introducing, kanaDrill, word, letterAudio }
  })
  useEffect(() => {
    const { introducing, kanaDrill, word, letterAudio } = autoState.current
    const decision = resolveChoiceAutoAudio({
      question,
      autoAudio,
      aidAudio: audio,
      introducing,
      kanaDrill,
      letterAudio,
      meaningAudio,
      wordAudioText: word?.audioText,
      hasVoice: audioService.hasVoice,
    })
    if (decision) {
      audioService.play(decision.text, decision.speaker ? { speaker: decision.speaker } : undefined)
    }
    return () => audioService.stop()
  }, [question, autoAudio, audio, meaningAudio])

  // Pilihan dibacakan saat diketuk. Soal dengar dikecualikan karena suaranya akan membocorkan jawaban,
  // soal tanpa bantuan (`NO_AID`) dan tes JLPT (`muteChoiceAudio`) juga dibisukan.
  const choose = (choice: string) => {
    if (checked) {
      onDismiss?.()
      return
    }
    const decision = resolveChoiceClickAudio({
      question,
      choice,
      aidAudio: audio,
      muteChoiceAudio,
      isKanaText: (text) => kanaTexts.has(text),
      kanaOfRomaji,
    })
    if (decision) {
      audioService.play(decision.text, decision.speaker ? { speaker: decision.speaker } : undefined)
    }
    onSelect(choice)
  }

  useEffect(() => {
    if (checked) return
    const onKey = (event: KeyboardEvent) => {
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.shiftKey ||
        event.isComposing ||
        event.keyCode === 229 ||
        event.defaultPrevented
      ) {
        return
      }
      if (!/^[1-9]$/.test(event.key)) return
      const target = event.target as HTMLElement | null
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target?.isContentEditable ||
        target?.closest('dialog, [role="dialog"]')
      ) {
        return
      }
      if (document.querySelector('dialog[open]')) return
      const choice = choices[Number(event.key) - 1]
      if (choice !== undefined) choose(choice)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const won = (choice: string) => checked && choice === selected && choice === question.answer

  const stateOf = (choice: string): ChoiceState => {
    if (!checked) return choice === selected ? 'selected' : 'idle'
    if (choice === question.answer) return 'correct'
    if (choice === selected) return 'wrong'
    return 'disabled'
  }

  // Soal situasi: narasi, lalu ucapan lawan bicara di gelembung, lalu pertanyaan yang jelas.
  const situation =
    question.type === 'L04' &&
    !picture &&
    !kanaPick &&
    !question.reading &&
    Boolean(question.prompt.jp) &&
    question.prompt.id.trimEnd().endsWith(':')

  const title = questionTitle(question)
  const spoken = 'prompt' in question && 'jp' in question.prompt ? (question.prompt.jp ?? '') : ''
  // Kata pembawa yang dikosongkan (□車) tidak diberi furigana: bacaan huruf sisanya bergantung pada kata utuhnya
  // (でんしゃ, bukan くるま), dan suaranya sudah membacakan kata itu.
  const blanked = question.type === 'L04' && Boolean(question.prompt.audioText)
  const spokenAudio =
    question.type === 'L04' && question.prompt.audioText ? question.prompt.audioText : spoken
  const single = kanjiDrill && [...spoken].length <= 2
  let utterance: ReactNode = null
  if (question.type === 'L03' && !question.sign) {
    utterance = (
      <Utterance
        title={title}
        text={question.prompt.jp}
        kana={meaningKana}
        audio={meaningAudio}
        newIds={newIds}
        openIds={openIds}
        furigana={!(kanjiDrill && question.bare)}
        kanji={single}
      />
    )
  } else if (situation) {
    utterance = (
      <Utterance
        title={question.instruction ?? t.questions.situationAsk}
        before={<p className={styles.situation}>{question.prompt.id}</p>}
        text={spoken}
        audio={spokenAudio}
        newIds={newIds}
      />
    )
  } else if (question.type === 'L04' && !picture && !kanaPick) {
    utterance = (
      <Utterance
        title={title}
        lead={question.context}
        context={spoken ? question.prompt.id : undefined}
        plain={spoken ? undefined : question.prompt.id}
        text={spoken || undefined}
        audio={spoken && !question.reading ? spokenAudio : undefined}
        newIds={newIds}
        hints={!question.reading && !blanked}
        furigana={!question.reading && !blanked}
        kanji={single}
      />
    )
  } else if (question.type === 'L09') {
    utterance = (
      <>
        <div className={styles.head} style={{ '--speaker-cat': '40px' } as CSSProperties}>
          <SpeakerCat />
          <h1 className={styles.title}>{title}</h1>
          <span className={styles.headEnd} />
        </div>
        {question.prompt.id && <p className={styles.fillMeaning}>{question.prompt.id}</p>}
      </>
    )
  }

  const label = (choice: string) => {
    const jp = isJapanese(choice)
    if (!jp)
      return isDialog(choice)
        ? dialogLines(choice).map((line, index) => (
            <span key={index} className={styles.choiceRow}>
              {line}
            </span>
          ))
        : mixedParts(choice).map((part, index) =>
            part.jp ? <Jp key={index}>{part.text}</Jp> : part.text,
          )
    if (kanaGrid && kanaTexts.has(choice)) return choice
    const kanjiPick = kanjiDrill && question.type === 'L04' && !question.reading
    return (
      <HintText
        text={choice}
        kana={kanjiPick ? null : undefined}
        hints={false}
        // Pada soal isian (L09), ukuran pilihan dibatasi paling besar sama dengan kalimat soalnya agar hierarki
        // tetap seimbang; pilihan 7 huruf di grid 2 kolom memakai --jp-xs supaya tidak menyentuh ikon status.
        size={
          isFill
            ? Math.min(
                choiceSizeOf(choice),
                fillSize,
                fillGrid && [...choice].length >= 7 ? 16 : 22,
              )
            : choiceSizeOf(choice)
        }
        className={styles.rubyBox}
      />
    )
  }

  const wordPrompt = question.type === 'L01' && !kanaTexts.has(question.prompt.jp)
  const PromptGroup = question.items.some((id) => /^(kanji:|kanjiword:|kanjicarrier:)/.test(id))
    ? 'div'
    : Fragment

  return (
    <>
      <PromptGroup {...(PromptGroup === 'div' ? { className: player.patternIntro } : {})}>
        {utterance ?? <h1 className={styles.title}>{title}</h1>}

        {question.type === 'L01' && (
          <Jp
            as="div"
            glyph
            className={cx(styles.kanaCard, introducing && styles.kanaCardSmall)}
            style={
              wordPrompt
                ? ({ '--glyph-size': `var(${JP_TOKEN[promptSize]})` } as CSSProperties)
                : undefined
            }
          >
            {question.prompt.jp}
          </Jp>
        )}

        {question.type === 'L02' && (
          <>
            <div
              className={cx(
                styles.audioRow,
                choices.some((choice) => [...choice].length >= 16) && styles.audioRowCompact,
              )}
            >
              <SpeakerCat />
              {question.audioParts ? (
                question.audioParts.map(({ text, label }) => (
                  <ListenButton key={label} text={text} label={label} />
                ))
              ) : (
                <>
                  <ListenButton
                    text={question.audioText}
                    label={t.questions.playAudio}
                    options={letterAudio ? { speaker: 'kana' } : undefined}
                    required
                  />
                  <ListenButton
                    text={question.audioText}
                    label={t.common.listenSlow}
                    options={letterAudio ? { slow: true, speaker: 'kana' } : { slow: true }}
                    required
                  />
                </>
              )}
            </div>
            {audioHint && (
              <p className={styles.audioFallbackHint} data-audio-hint>
                {t.questions.audioFallbackHint}
              </p>
            )}
          </>
        )}

        {question.type === 'L03' && question.sign && (
          <figure className={styles.sign}>
            <figcaption className={styles.signPlace}>{question.sign}</figcaption>
            <span className={styles.signText} lang="ja">
              {question.prompt.jp}
            </span>
          </figure>
        )}

        {kanaPick && question.type === 'L04' && (
          <div className={cx(styles.kanaCard, styles.kanaCardLatin)}>{question.prompt.id}</div>
        )}

        {question.type === 'L10' && word && (
          <WordCard
            key={question.id}
            item={word}
            face={question.face}
            fresh={question.fresh === true}
            revealed={checked}
          />
        )}

        {question.type === 'L09' &&
          (() => {
            // Tanda baca langsung sesudah rumpang menempel ke rumpang supaya tidak yatim di awal baris baru.
            const afterLead = /^[。、？！…]+/u.exec(question.prompt.after)?.[0] ?? ''
            const afterRest = question.prompt.after.slice(afterLead.length)
            return (
              <p className={styles.fillSentence}>
                {question.prompt.before && (
                  <HintText
                    text={question.prompt.before}
                    newIds={newIds}
                    size={fillSize}
                    dictionary={fillWords}
                  />
                )}
                <span className={styles.blankKeep}>
                  <span
                    className={cx(
                      styles.blank,
                      selected && styles.blankFilled,
                      checked &&
                        (selected === question.answer ? styles.blankRight : styles.blankWrong),
                    )}
                    aria-label={selected ?? t.questions.blank}
                  >
                    {choices.map((choice) => (
                      <span key={choice} className={styles.blankGhost} aria-hidden="true">
                        <HintText text={choice} hints={false} size={fillSize} />
                      </span>
                    ))}
                    {selected && (
                      <span className={styles.blankValue}>
                        <HintText text={selected} hints={false} size={fillSize} />
                      </span>
                    )}
                  </span>
                  {afterLead && <HintText text={afterLead} hints={false} size={fillSize} />}
                </span>
                {afterRest && (
                  <HintText
                    text={afterRest}
                    newIds={newIds}
                    size={fillSize}
                    dictionary={fillWords}
                  />
                )}
              </p>
            )
          })()}

        {intro}
      </PromptGroup>

      {picture ? (
        <div
          className={cx(styles.pictureGrid, roomy && styles.roomy)}
          role="group"
          aria-label={t.questions.yourAnswer}
        >
          {choices.map((choice, index) => (
            <ChoiceButton
              key={choice}
              align="center"
              shortcut={index + 1}
              state={stateOf(choice)}
              keepEnabled={Boolean(onDismiss)}
              className={cx(styles.pictureCard, won(choice) && styles.win)}
              onClick={() => choose(choice)}
            >
              <span className={styles.pictureInner}>
                <span className={styles.pictureEmoji} aria-hidden="true">
                  {pictureOf(choice)}
                </span>
                <span lang="ja" className={styles.pictureWord}>
                  <HintText
                    text={choice}
                    hints={false}
                    size={choiceSizeOf(choice)}
                    className={styles.rubyBox}
                  />
                </span>
              </span>
            </ChoiceButton>
          ))}
        </div>
      ) : (
        <div
          className={cx(
            grid || fillGrid ? styles.grid : styles.list,
            fillGrid && styles.fillGrid,
            isFill && !fillGrid && styles.fillList,
            roomy && styles.roomy,
          )}
          role="group"
          aria-label={t.questions.yourAnswer}
        >
          {choices.map((choice, index) => {
            const jp = isJapanese(choice)
            return (
              <ChoiceButton
                key={choice}
                align="center"
                shortcut={index + 1}
                state={stateOf(choice)}
                keepEnabled={Boolean(onDismiss)}
                lang={jp ? 'ja' : undefined}
                className={cx(
                  fillGrid ? styles.fillGridChoice : !grid && styles.rowChoice,
                  won(choice) && styles.win,
                )}
                onClick={() => choose(choice)}
              >
                <span
                  className={
                    grid
                      ? jp
                        ? styles.kanaChoice
                        : styles.romaji
                      : jp
                        ? styles.jpChoice
                        : !isDialog(choice) && choice.length > 44
                          ? styles.latinLong
                          : undefined
                  }
                >
                  {label(choice)}
                </span>
              </ChoiceButton>
            )
          })}
        </div>
      )}
    </>
  )
}

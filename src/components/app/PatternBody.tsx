import { Fragment, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react'
import { Icon, Jp } from '@/components/ui'
import jpStyles from '@/components/ui/Jp.module.css'
import { hasKanji, tokenize } from '@/domain/hints'
import { unreadKanjiParts, useKanjiLearned } from '@/hooks/useReadingAid'
import { observeJukugoRuby, rubyScopeOf } from '@/lib/alignJukugoRuby'
import { displayGlossary } from '@/services/local/contentService'
import { withJp } from './withJp'
import styles from './PatternBody.module.css'

function renderRuby(spans: readonly { text: string; reading: string }[]) {
  return (
    <ruby
      className={jpStyles.annotation}
      data-furigana
      data-jukugo={spans.length > 1 ? 'true' : undefined}
    >
      <span className={jpStyles.rubyBase} data-ruby-base>
        {spans.map((span, index) => (
          <span key={index} data-ruby-char>
            {span.text}
          </span>
        ))}
      </span>
      <rt>
        <span className={jpStyles.rtTrack} data-ruby-track>
          {spans.map((span, index) => (
            <span key={index} data-ruby-part>
              {span.reading}
            </span>
          ))}
        </span>
      </rt>
    </ruby>
  )
}

/**
 * Tentukan furigana dari teks utuh tanpa tanda `[ ]` terlebih dahulu agar batas sorotan tidak memotong
 * bentuk konjugasi (mis. `来[ればよかった]` tetap membaca `来` sebagai `く`, bukan `き`).
 */
function MarkedJp({ text }: { text: string }) {
  const isKanjiLearned = useKanjiLearned()
  const root = useRef<HTMLSpanElement>(null)
  const { plain, markedAt } = useMemo(() => {
    const flags: boolean[] = []
    let out = ''
    let inMark = false
    for (const ch of text) {
      if (ch === '[') {
        inMark = true
        continue
      }
      if (ch === ']') {
        inMark = false
        continue
      }
      out += ch
      flags.push(inMark)
    }
    return { plain: out, markedAt: flags }
  }, [text])

  useLayoutEffect(() => {
    const node = root.current
    if (!node || !hasKanji(plain)) return
    return observeJukugoRuby(rubyScopeOf(node))
  }, [text, plain, isKanjiLearned])

  const grouped = useMemo(() => {
    const segments = hasKanji(plain) ? tokenize(plain, displayGlossary) : [{ text: plain }]
    const atoms: { key: string; node: ReactNode; hi: boolean }[] = []
    let pos = 0
    const pushPlain = (keyPrefix: string, slice: string) => {
      const chars = [...slice]
      let start = 0
      while (start < chars.length) {
        const hi = Boolean(markedAt[pos + start])
        let end = start + 1
        while (end < chars.length && Boolean(markedAt[pos + end]) === hi) end++
        atoms.push({ key: `${keyPrefix}-${start}`, hi, node: chars.slice(start, end).join('') })
        start = end
      }
      pos += chars.length
    }
    segments.forEach((segment, sIdx) => {
      if (!hasKanji(segment.text)) {
        pushPlain(String(sIdx), segment.text)
        return
      }
      unreadKanjiParts(segment, isKanjiLearned).forEach((part, pIdx) => {
        if (!part.reading) {
          pushPlain(`${sIdx}-${pIdx}`, part.text)
          return
        }
        const spans = part.spans ?? [{ text: part.text, reading: part.reading }]
        const totalLen = [...part.text].length
        const flags = markedAt.slice(pos, pos + totalLen)
        const uniform = flags.every((flag) => flag === flags[0])
        if (uniform || spans.length === 1) {
          atoms.push({
            key: `${sIdx}-${pIdx}`,
            hi: flags.some(Boolean),
            node: renderRuby(spans),
          })
          pos += totalLen
          return
        }
        spans.forEach((span, spIdx) => {
          const spanLen = [...span.text].length
          const hi = markedAt.slice(pos, pos + spanLen).some(Boolean)
          atoms.push({
            key: `${sIdx}-${pIdx}-${spIdx}`,
            hi,
            node: renderRuby([span]),
          })
          pos += spanLen
        })
      })
    })
    const out: ReactNode[] = []
    let i = 0
    while (i < atoms.length) {
      const hi = atoms[i]!.hi
      const run: ReactNode[] = []
      while (i < atoms.length && atoms[i]!.hi === hi) {
        run.push(<Fragment key={atoms[i]!.key}>{atoms[i]!.node}</Fragment>)
        i++
      }
      out.push(hi ? <mark key={`g-${i}`}>{run}</mark> : <Fragment key={`g-${i}`}>{run}</Fragment>)
    }
    return out
  }, [plain, markedAt, isKanjiLearned])

  return (
    <span ref={root} lang="ja">
      <Jp>{grouped}</Jp>
    </span>
  )
}

export function PatternBody({ body }: { body: string }) {
  const lines = body.split('\n').filter((line) => line.trim().length > 0)
  if (lines.length === 0) return null
  return (
    <div className={styles.rules}>
      {lines.map((line, index) => {
        const match = /^([^:]*):\s*(.+)$/.exec(line)
        const [, label = '', value = ''] = match ?? []
        const arrow = /^(.+?)\s*→\s*(.+)$/.exec(value)
        if (!match || (!arrow && /[A-Za-z]/.test(value))) {
          return (
            <p key={index} className={styles.detailBody}>
              {withJp(line.replace(/\[(.+?)\]/g, '$1'))}
            </p>
          )
        }
        let shown = <MarkedJp text={value} />
        if (arrow) {
          const [, from = '', to = ''] = arrow
          let same = 0
          while (same < from.length && from[same] === to[same]) same++
          const tail = to.includes('[')
            ? to
            : same < to.length
              ? `${to.slice(0, same)}[${to.slice(same)}]`
              : to
          shown = (
            <>
              <MarkedJp text={from.replace(/[[\]]/g, '')} />
              <Icon name="chevronRight" size={16} strokeWidth={3} />
              <MarkedJp text={tail} />
            </>
          )
        }
        return (
          <dl key={index} className={styles.ruleRow}>
            <dt>{withJp(label)}</dt>
            <dd>{shown}</dd>
          </dl>
        )
      })}
    </div>
  )
}

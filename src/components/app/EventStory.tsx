import { useState } from 'react'
import { Button, Cat, IconButton, Jp } from '@/components/ui'
import { useModalDialog } from '@/components/ui/useModalDialog'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import { PAGE_H, PAGE_W, type StoryPanel } from './eventStories'
import styles from './EventStory.module.css'

interface EventStoryProps {
  title: string
  panels: StoryPanel[]
  lines: readonly string[]
  nextLabel: string
  doneLabel: string
  onDone: () => void
}

const px = (value: number) => `${(value / PAGE_W) * 100}%`
const py = (value: number) => `${(value / PAGE_H) * 100}%`
const points = (panel: StoryPanel) => panel.shape.map(([x, y]) => `${x},${y}`).join(' ')

/** Garis luar balon: elips dengan ekor, atau duri untuk teriakan. */
function balloonPath({ x, y, w, h, shout, tip }: NonNullable<StoryPanel['bubble']>): string {
  if (shout) {
    const spikes = 14
    return `M${Array.from({ length: spikes * 2 }, (_, i) => {
      const angle = (i / spikes) * Math.PI - Math.PI / 2
      const reach = i % 2 ? 0.88 : 1.12
      return `${(x + Math.cos(angle) * (w / 2) * reach).toFixed(1)} ${(y + Math.sin(angle) * (h / 2) * reach).toFixed(1)}`
    }).join('L')}Z`
  }
  const on = (angle: number) =>
    `${(x + Math.cos(angle) * (w / 2)).toFixed(1)} ${(y + Math.sin(angle) * (h / 2)).toFixed(1)}`
  const aim = tip ? Math.atan2((tip[1] - y) / (h / 2), (tip[0] - x) / (w / 2)) : Math.PI / 2
  const gap = tip ? 0.2 : 0
  return `M${on(aim + gap)}A${w / 2} ${h / 2} 0 1 1 ${on(aim - gap)}${tip ? `L${tip[0]} ${tip[1]}` : ''}Z`
}

function Art({ html }: { html: string }) {
  return (
    <svg
      className={styles.art}
      viewBox={`0 0 ${PAGE_W} ${PAGE_H}`}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

function Panel({ panel, line }: { panel: StoryPanel; line: string }) {
  const { cat, bubble, note } = panel
  const [cry, rest] = line.split('\n')
  const clip = `polygon(${panel.shape.map(([x, y]) => `${px(x)} ${py(y)}`).join(', ')})`
  const figures = (
    <>
      {cat && (
        <span
          className={styles.cat}
          style={{ left: px(cat.x), top: py(cat.y), width: px(cat.size) }}
        >
          <Cat
            wear={cat.wear}
            mood={cat.mood}
            expression={cat.expression}
            facing={cat.facing}
            size="100%"
            label=""
          />
        </span>
      )}
      {panel.front && <Art html={panel.front} />}
    </>
  )
  const frame = (
    <svg className={styles.art} viewBox={`0 0 ${PAGE_W} ${PAGE_H}`} aria-hidden="true">
      <polygon points={points(panel)} className={styles.frame} />
    </svg>
  )

  return (
    <figure className={styles.panel}>
      <div className={styles.layer} style={{ clipPath: clip }}>
        <Art html={panel.back} />
        {!panel.breakout && figures}
      </div>
      {frame}
      {panel.breakout && figures}
      {bubble && (
        <>
          <svg className={styles.art} viewBox={`0 0 ${PAGE_W} ${PAGE_H}`} aria-hidden="true">
            <path d={balloonPath(bubble)} className={styles.balloon} />
          </svg>
          <span className={styles.speech} style={{ left: px(bubble.x), top: py(bubble.y) }}>
            <Jp>
              <>
                {bubble.parts.map(([text, reading], i) =>
                  reading ? (
                    <ruby key={i}>
                      {text}
                      <rt>{reading}</rt>
                    </ruby>
                  ) : (
                    text
                  ),
                )}
              </>
            </Jp>
          </span>
        </>
      )}
      <figcaption
        className={styles.note}
        data-align={note.align}
        style={{ left: px(note.x), top: py(note.y) }}
      >
        {rest ? (
          <>
            <strong>{cry}</strong>
            {`\n${rest}`}
          </>
        ) : (
          <strong>{cry}</strong>
        )}
      </figcaption>
    </figure>
  )
}

/** Komik pembuka event, sekali per event: tiap ketukan membuka panel berikutnya. */
export function EventStory({
  title,
  panels,
  lines,
  nextLabel,
  doneLabel,
  onDone,
}: EventStoryProps) {
  const [shown, setShown] = useState(1)
  const dialogProps = useModalDialog(true, onDone)
  const done = shown >= panels.length
  const next = () => (done ? onDone() : setShown(shown + 1))

  return (
    <dialog {...dialogProps} className={styles.story} aria-label={title} data-event-story>
      <div className={styles.block}>
        <header className={styles.head}>
          <h2 className={styles.title} tabIndex={-1} data-initial-focus>
            {title}
          </h2>
          <IconButton icon="close" label={t.common.close} onClick={onDone} />
        </header>
        <div className={cx(styles.page, done && styles.read)} onClick={done ? undefined : next}>
          <svg className={styles.art} viewBox={`0 0 ${PAGE_W} ${PAGE_H}`} aria-hidden="true">
            {panels.slice(shown).map((panel, i) => (
              <polygon key={i} points={points(panel)} className={styles.empty} />
            ))}
          </svg>
          {panels.slice(0, shown).map((panel, i) => (
            <Panel key={i} panel={panel} line={lines[i] ?? ''} />
          ))}
        </div>
        <Button block onClick={next}>
          {done ? doneLabel : nextLabel}
        </Button>
      </div>
    </dialog>
  )
}

import { useState } from 'react'
import { Button, Cat, IconButton, Jp } from '@/components/ui'
import { useModalDialog } from '@/components/ui/useModalDialog'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import type { StoryPanel } from './eventStories'
import styles from './EventStory.module.css'

interface EventStoryProps {
  title: string
  panels: StoryPanel[]
  lines: readonly string[]
  nextLabel: string
  doneLabel: string
  onDone: () => void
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
        <div className={styles.page} onClick={done ? undefined : next}>
          {panels.map((panel, i) => {
            const open = i < shown
            return (
              <figure
                key={i}
                className={cx(styles.panel, panel.wide && styles.wide, open && styles.open)}
                aria-hidden={!open || undefined}
              >
                <div className={styles.frame}>
                  {open && (
                    <>
                      {' '}
                      <svg
                        className={styles.art}
                        viewBox={panel.viewBox}
                        preserveAspectRatio="xMidYMid slice"
                        aria-hidden="true"
                        dangerouslySetInnerHTML={{ __html: panel.art }}
                      />
                      {panel.cat && (
                        <span
                          className={styles.cat}
                          style={{
                            left: `${panel.cat.left}%`,
                            bottom: `${panel.cat.bottom}%`,
                            width: `${panel.cat.width}%`,
                          }}
                        >
                          <Cat
                            wear={panel.cat.wear}
                            expression={panel.cat.expression}
                            size="100%"
                            label=""
                          />
                        </span>
                      )}
                      {panel.bubble && (
                        <span
                          className={styles.bubble}
                          data-tail={panel.bubble.tail}
                          style={{ left: `${panel.bubble.left}%`, top: `${panel.bubble.top}%` }}
                        >
                          <Jp>
                            <>
                              {panel.bubble.parts.map(([text, reading], k) =>
                                reading ? (
                                  <ruby key={k}>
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
                      )}
                    </>
                  )}
                </div>
                <figcaption className={styles.line}>{lines[i]}</figcaption>
              </figure>
            )
          })}
        </div>
        <Button block onClick={next}>
          {done ? doneLabel : nextLabel}
        </Button>
      </div>
    </dialog>
  )
}

import { useEffect, useRef, type CSSProperties } from 'react'
import type { Season } from '@/domain/japanSeason'
import { useJapanSeason } from '@/hooks/useJapanSeason'
import styles from './SeasonalBackdrop.module.css'

function Blossom({
  x,
  y,
  scale = 1,
  turn = 0,
}: {
  x: number
  y: number
  scale?: number
  turn?: number
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${scale})`}>
      {[0, 72, 144, 216, 288].map((angle) => (
        <path
          key={angle}
          transform={`rotate(${angle})`}
          d="M0 1C-15-4-20-20-10-27L-3-25 0-31C13-28 15-10 0 1Z"
          fill="var(--season-leaf)"
          stroke="var(--season-line)"
          strokeWidth="1.4"
        />
      ))}
      <circle r="4" fill="var(--season-ink)" opacity=".5" />
      {[0, 72, 144, 216, 288].map((angle) => (
        <path
          key={angle}
          transform={`rotate(${angle})`}
          d="M0-3 0-13"
          stroke="var(--season-ink)"
          strokeWidth="1.1"
          opacity=".35"
        />
      ))}
    </g>
  )
}

function Maple({
  x,
  y,
  scale = 1,
  turn = 0,
}: {
  x: number
  y: number
  scale?: number
  turn?: number
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${scale})`}>
      <path
        d="M0 15-10 23-11 9-29 8-23-1-37-19-16-15-17-30-7-22 0-47 7-22 17-30 16-15 37-19 23-1 29 8 11 9 10 23Z"
        fill="var(--season-leaf)"
        stroke="var(--season-line)"
        strokeLinejoin="round"
        strokeWidth="1.4"
      />
      <path
        d="M0 32V-29M0 9-21-11M0 9 21-11"
        fill="none"
        stroke="var(--season-ink)"
        opacity=".35"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </g>
  )
}

function Leaves({
  x,
  y,
  turn = 0,
  scale = 1,
}: {
  x: number
  y: number
  turn?: number
  scale?: number
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${scale})`}>
      <path
        d="M0 25Q-7-1-34-13-33 12 0 25ZM0 8Q4-21 29-29 32-2 0 8ZM0-7Q-4-31-25-40-30-17 0-7Z"
        fill="var(--season-leaf)"
        stroke="var(--season-line)"
        strokeWidth="1.3"
      />
      <path
        d="M0 39V-12M0 25-24-5M0 8 20-18M0-7-18-29"
        fill="none"
        stroke="var(--season-ink)"
        opacity=".35"
        strokeWidth="1.1"
      />
    </g>
  )
}

function SeasonalScene({ season }: { season: Season }) {
  return (
    <svg className={styles.scene} viewBox="0 0 700 300" fill="none" preserveAspectRatio="none">
      <path
        d="M0 224Q102 160 205 205T416 219Q568 173 700 212V300H0Z"
        fill="var(--season-hill)"
        opacity=".45"
      />
      <g transform="translate(0 -54) scale(1 1.2)">
        {season === 'winter' ? (
          <>
            <g stroke="var(--season-branch)" strokeWidth="3" strokeLinecap="round">
              <path d="M101 257 103 100M104 173 64 140M103 150 136 114M104 126 85 108M598 254 596 146M596 198 567 173M596 181 618 159" />
            </g>
            <g stroke="var(--color-surface)" strokeWidth="6" strokeLinecap="round">
              <path d="M65 137 86 154M112 138 132 116M569 169 586 184" />
            </g>
            <g
              fill="var(--season-leaf)"
              stroke="var(--season-line)"
              strokeWidth="1.3"
              strokeLinejoin="round"
              opacity=".7"
            >
              <path d="M640 264 613 264 628 241 619 242 636 215 630 215 650 181 669 215 663 215 679 242 671 241 687 264Z" />
              <path d="M43 269H11L28 244 21 244 40 211 59 244 52 244 70 269Z" />
            </g>
            <path d="M640 198 650 181 660 198M30 229 40 211 50 229" fill="var(--color-surface)" />
            <g fill="var(--color-surface)">
              <circle cx="164" cy="111" r="4" />
              <circle cx="558" cy="106" r="4" />
              <circle cx="674" cy="146" r="3.5" />
              <circle cx="52" cy="184" r="3" />
              <circle cx="471" cy="162" r="3" />
            </g>
          </>
        ) : (
          <>
            <g stroke="var(--season-branch)" strokeWidth="4" strokeLinecap="round" opacity=".8">
              <path d="M92 263 92 143M92 203 56 164M92 185 127 146M619 260 618 158M618 216 648 187M618 194 593 170" />
            </g>
            <g fill="var(--season-leaf)" opacity=".52">
              <path d="M26 148Q6 125 32 109 23 80 56 79 59 51 87 64 111 37 132 64 166 64 163 93 196 113 173 135 175 161 144 163 123 181 102 166 77 181 61 162 32 171 26 148Z" />
              <path d="M564 166Q551 146 574 132 566 105 593 105 606 79 626 94 655 85 662 110 692 115 684 140 706 163 680 176 668 197 642 186 619 203 603 185 573 191 564 166Z" />
            </g>
            {season === 'hanami' && (
              <g opacity=".75">
                <Blossom x={36} y={124} scale={0.27} />
                <Blossom x={132} y={87} scale={0.32} />
                <Blossom x={153} y={140} scale={0.24} />
                <Blossom x={600} y={125} scale={0.27} />
                <Blossom x={663} y={158} scale={0.25} />
                <path
                  d="M198 172Q183 161 191 154 205 156 203 166Z M530 209Q517 199 523 191 540 194 535 203Z M151 263Q142 256 147 251 158 253 157 259Z"
                  fill="var(--season-leaf)"
                />
              </g>
            )}
            {season === 'autumn' && (
              <g opacity=".8">
                <Maple x={41} y={123} scale={0.28} turn={-30} />
                <Maple x={134} y={97} scale={0.32} turn={21} />
                <Maple x={663} y={158} scale={0.3} turn={-24} />
                <Maple x={167} y={211} scale={0.24} turn={70} />
                <Maple x={548} y={243} scale={0.2} turn={-50} />
                <Maple x={83} y={270} scale={0.23} turn={110} />
              </g>
            )}
            {season === 'summer' && (
              <>
                <path
                  d="M233 261Q350 241 470 260M274 273Q349 260 424 273"
                  stroke="var(--season-line)"
                  strokeWidth="2"
                  opacity=".35"
                />
                <path
                  d="M561 258Q556 235 543 225M561 258Q565 234 577 226M562 258V229"
                  stroke="var(--season-branch)"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </>
            )}
          </>
        )}
      </g>
      <path
        d="M0 265Q158 236 284 271T519 264Q621 244 700 267V300H0Z"
        fill="var(--season-hill)"
        opacity=".65"
      />
      <path
        d="M0 267Q158 238 284 273M522 265Q621 245 700 268"
        stroke="var(--season-line)"
        strokeWidth="1.2"
        opacity=".3"
      />
    </svg>
  )
}

export function SeasonalBackdrop({
  compact = false,
  stage = false,
}: {
  compact?: boolean
  stage?: boolean
}) {
  const season = useJapanSeason()
  const backdrop = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = backdrop.current
    if (!element || stage) return
    let visible = true
    const pause = () => {
      element.dataset.paused = String(document.hidden || !visible)
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry) return
      visible = entry.isIntersecting
      pause()
    })
    observer.observe(element)
    document.addEventListener('visibilitychange', pause)
    pause()
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', pause)
    }
  }, [stage])

  return (
    <div
      ref={backdrop}
      className={styles.backdrop}
      data-season={season}
      data-compact={compact || undefined}
      data-stage={stage || undefined}
      aria-hidden="true"
    >
      {!stage && (
        <svg className={styles.corner} viewBox="0 0 420 320" fill="none">
          <g stroke="var(--season-branch)" strokeLinecap="round" strokeLinejoin="round">
            <path d="M440 14Q348 96 298 106T180 157Q112 180 46 176" strokeWidth="7" />
            <path
              d="M344 73Q299 67 261 33M292 108Q278 154 234 186M212 143Q183 116 153 108M140 168Q120 207 72 219"
              strokeWidth="3.5"
            />
          </g>
          {season === 'hanami' && (
            <>
              <Blossom x={328} y={72} scale={0.95} turn={16} />
              <Blossom x={273} y={39} scale={0.68} turn={-14} />
              <Blossom x={270} y={127} scale={0.9} turn={28} />
              <Blossom x={188} y={144} scale={0.72} turn={-9} />
              <Blossom x={133} y={174} scale={0.94} turn={12} />
              <Blossom x={77} y={214} scale={0.6} turn={38} />
              <path
                d="M121 254Q104 245 108 231 124 230 127 244Z M243 232Q231 219 238 210 254 214 252 225Z"
                fill="var(--season-leaf)"
              />
              <path
                d="M207 92Q208 75 225 73 226 91 207 92Z M316 139Q330 135 335 119 315 120 316 139Z"
                fill="var(--season-branch)"
                opacity=".55"
              />
            </>
          )}
          {season === 'autumn' && (
            <>
              <Maple x={335} y={62} scale={0.9} turn={-38} />
              <Maple x={270} y={42} scale={0.7} turn={-20} />
              <Maple x={283} y={126} scale={1.02} turn={40} />
              <Maple x={195} y={139} scale={0.7} turn={-34} />
              <Maple x={135} y={179} scale={0.9} turn={39} />
              <Maple x={75} y={215} scale={0.6} turn={-33} />
              <Maple x={208} y={254} scale={0.4} turn={126} />
            </>
          )}
          {season === 'summer' && (
            <>
              <Leaves x={322} y={70} turn={45} scale={1.25} />
              <Leaves x={266} y={42} turn={-34} scale={0.8} />
              <Leaves x={267} y={132} turn={29} scale={1.05} />
              <Leaves x={179} y={140} turn={-40} scale={1.1} />
              <Leaves x={114} y={185} turn={34} scale={0.95} />
              <g className={styles.chime}>
                <path d="M231 151V198" stroke="var(--season-branch)" strokeWidth="1.5" />
                <path
                  d="M213 221Q211 197 231 196 251 197 249 221Z"
                  fill="var(--color-surface)"
                  fillOpacity=".7"
                  stroke="var(--season-line)"
                  strokeWidth="1.8"
                />
                <path
                  d="M215 219Q231 225 247 219M231 220V239"
                  stroke="var(--season-ink)"
                  strokeWidth="1.3"
                  opacity=".6"
                />
                <path
                  d="M226 239 240 241 234 279 222 275Z"
                  fill="var(--season-leaf)"
                  stroke="var(--season-line)"
                  strokeWidth="1.2"
                />
                <path d="M231 247 228 267" stroke="var(--season-ink)" opacity=".4" />
              </g>
            </>
          )}
          {season === 'winter' && (
            <>
              <g
                stroke="var(--season-ink)"
                strokeOpacity=".28"
                strokeWidth="2.4"
                strokeLinecap="round"
              >
                {[
                  { x: 327, y: 85, s: 1.1 },
                  { x: 259, y: 126, s: 0.8 },
                  { x: 144, y: 176, s: 0.95 },
                ].map(({ x, y, s }) => (
                  <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
                    <path d="M0 0Q-21-5-36-24M0 0Q-19-13-27-35M0 0Q-9-19-12-41M0 0Q1-19 5-43M0 0Q12-19 23-35M0 0Q22-11 37-21M0 0Q27-2 43-8" />
                  </g>
                ))}
              </g>
              <g stroke="var(--color-surface)" strokeWidth="8" strokeLinecap="round">
                <path d="M300 50Q318 37 340 49M241 99Q256 91 272 100M119 146Q137 135 159 146M202 146 181 155 170 156" />
              </g>
              <g fill="var(--season-ink)" opacity=".18">
                <circle cx="68" cy="106" r="4" />
                <circle cx="205" cy="59" r="3" />
                <circle cx="303" cy="198" r="4" />
                <circle cx="130" cy="256" r="3" />
                <circle cx="58" cy="239" r="2.5" />
              </g>
            </>
          )}
        </svg>
      )}
      {(stage || compact) && <SeasonalScene season={season} />}
      <svg
        className={styles.landscape}
        viewBox="0 0 1200 180"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M0 102Q94 58 222 107T486 115Q651 57 807 105T1200 73V180H0Z"
          fill="var(--season-hill)"
          opacity=".5"
        />
        <path
          d="M0 136Q199 99 388 148T766 132Q1020 102 1200 145V180H0Z"
          fill="var(--season-hill)"
          opacity=".6"
        />
        <path
          d="M0 137Q199 100 388 149M772 131Q1020 101 1200 144"
          stroke="var(--season-line)"
          opacity=".35"
        />
      </svg>
      <svg className={styles.accent} viewBox="0 0 120 130" fill="none">
        {season === 'hanami' && (
          <>
            <Blossom x={28} y={101} scale={0.52} turn={36} />
            <path d="M71 75Q54 64 58 51 77 51 77 65Z" fill="var(--season-leaf)" />
          </>
        )}
        {season === 'autumn' && (
          <>
            <Maple x={34} y={100} scale={0.6} turn={-56} />
            <Maple x={81} y={62} scale={0.35} turn={54} />
          </>
        )}
        {season === 'summer' && (
          <>
            <Leaves x={19} y={122} scale={1.05} turn={12} />
            <Leaves x={59} y={111} scale={0.66} turn={34} />
          </>
        )}
        {season === 'winter' && (
          <g fill="var(--season-hill)" stroke="var(--season-line)" strokeWidth="1.3">
            <path d="M14 118 30 90 25 91 40 68 53 94 48 92 64 118Z" />
            <path d="M47 123 63 98 57 98 75 66 92 97 87 96 102 123Z" />
            <path
              d="M32 84 40 68 49 86Z M65 83 75 66 84 84Z"
              fill="var(--color-surface)"
              stroke="none"
            />
          </g>
        )}
      </svg>
      {!stage && season !== 'summer' && (
        <div className={styles.drift}>
          {Array.from({ length: compact ? 3 : 4 }, (_, index) => (
            <span key={index} className={styles.particle} style={{ '--i': index } as CSSProperties}>
              <svg viewBox="0 0 80 80" fill="none">
                {season === 'winter' && <circle cx="40" cy="40" r="7" fill="var(--season-line)" />}
                {season === 'hanami' && (
                  <path
                    d="M32 57C15 41 24 17 43 16L44 23 51 22C61 39 51 57 32 57Z"
                    fill="var(--season-leaf)"
                  />
                )}
                {season === 'autumn' && <Maple x={40} y={44} scale={0.7} turn={20} />}
              </svg>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

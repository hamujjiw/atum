import { useEffect, useRef, useState } from 'react'
import { Cat } from '@/components/ui'
import { TAB_HOST, type HostTab, type Invite } from '@/domain/hosts'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './TabHost.module.css'

/**
 * Kucing tuan rumah di bawah isi utama tab, dengan papan nama dan sapaan. Diketuk untuk sapaan
 * berikutnya; kalimat pertama biasanya kabar dari tab itu (streak, ulangan, kata).
 */
export function TabHost({
  tab,
  lines,
  compact = false,
}: {
  tab: HostTab
  lines: string[]
  compact?: boolean
}) {
  const host = TAB_HOST[tab]
  const all = [...lines, ...t.hosts.lines[host]]
  const [index, setIndex] = useState(0)
  const [happy, setHappy] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const name = t.mascots[host].name
  return (
    <div className={cx(styles.host, compact && styles.compact)}>
      <button
        type="button"
        className={styles.cat}
        aria-label={t.hosts.tap(name)}
        onClick={() => {
          setIndex((current) => (current + 1) % all.length)
          setHappy(true)
          window.clearTimeout(timer.current)
          timer.current = window.setTimeout(() => setHappy(false), 1200)
        }}
      >
        <Cat mascot={host} mood={happy ? 'happy' : 'idle'} size={compact ? 44 : 64} label="" />
      </button>
      <p className={styles.bubble} role="status">
        <span className={styles.plate}>
          {name} · {t.hosts.role[host]}
        </span>
        <span key={index} className={styles.line}>
          {all[index % all.length]}
        </span>
      </p>
    </div>
  )
}

/** Ajakan santai di bawah ringkasan sesi, dari satu tuan rumah. Bukan pop-up. */
export function InviteCard({ invite, onGo }: { invite: Invite; onGo: () => void }) {
  const text =
    invite.kind === 'mistakes'
      ? t.invite.mistakes(invite.count)
      : invite.kind === 'kanji'
        ? t.invite.kanji
        : t.invite.words(invite.count)
  return (
    <div className={styles.invite}>
      <Cat mascot={invite.host} face mood="happy" size={40} label="" />
      <p className={styles.inviteText}>
        <b className={styles.inviteName}>{t.mascots[invite.host].name}</b>
        {text}
      </p>
      <button type="button" className={cx(styles.go)} onClick={onGo}>
        {t.invite.go}
      </button>
    </div>
  )
}

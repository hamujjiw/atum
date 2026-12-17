import { Paw } from '@/components/ui'
import { t } from '@/strings'

/** Layar pembuka statis yang sama dengan isi #root di index.html, selagi rute pertama menunggu datanya. */
export function BootSplash({ overlay = false }: { overlay?: boolean }) {
  return (
    <div
      className={overlay ? 'boot boot-overlay' : 'boot'}
      data-overlay-open={overlay ? '' : undefined}
      aria-busy="true"
      aria-label={t.common.loading}
    >
      <Paw size={96} className="boot-paw" />
      <span className="boot-word">{t.app.name}</span>
    </div>
  )
}

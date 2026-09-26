import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { CatPile } from '@/components/app/CatPile'
import { BottomSheet, Button, Icon, Jp, Logo } from '@/components/ui'
import { DemoPresets } from '@/demo/DemoPresets'
import { demoEnabled } from '@/demo/applyPreset'
import { cx } from '@/lib/cx'
import { authService } from '@/services'
import { t } from '@/strings/id'
import styles from './Welcome.module.css'

export function Welcome() {
  const navigate = useNavigate()
  const [demoOpen, setDemoOpen] = useState(false)
  return (
    <main className={styles.screen}>
      <div className={cx(styles.hero, 'mizutama')}>
        <Logo size="lg" tone="white" />
        <Jp className={styles.tagline}>{t.app.tagline}</Jp>
        <div className={styles.catWrap}>
          <CatPile label={t.welcome.catAlt} />
        </div>
      </div>
      <div className={styles.panel}>
        <div className={styles.body}>
          <h1 className={styles.title}>{t.welcome.title}</h1>
          <p className={styles.lead}>{t.welcome.body}</p>
          <span className={styles.free}>
            <Icon name="check" size={16} strokeWidth={3} />
            {t.welcome.free}
          </span>
        </div>
        <div className={styles.actions}>
          <Button
            block
            onClick={() => {
              authService.startGuest()
              navigate('/kenalan')
            }}
          >
            {t.welcome.start}
          </Button>
          <Button block variant="ghost" onClick={() => navigate('/masuk?mode=masuk')}>
            {t.welcome.haveAccount}
          </Button>
          {demoEnabled && (
            <Button block variant="ghost" onClick={() => setDemoOpen(true)}>
              {t.welcome.demo}
            </Button>
          )}
          <Link to="/tentang" className={styles.aboutLink}>
            {t.welcome.aboutLink}
          </Link>
        </div>
      </div>
      {demoEnabled && (
        <BottomSheet open={demoOpen} onClose={() => setDemoOpen(false)} title={t.settings.demo}>
          <p className={styles.muted}>{t.settings.demoBody}</p>
          <DemoPresets onApplied={() => setDemoOpen(false)} />
        </BottomSheet>
      )}
    </main>
  )
}

import { useNavigate } from 'react-router'
import page from '@/components/app/Page.module.css'
import { Button, Cat, Icon, IconButton } from '@/components/ui'
import { SAWERIA_URL } from '@/domain/feedAtum'
import { t } from '@/strings'
import styles from './FeedAtum.module.css'

export function FeedCat({ small = false }: { small?: boolean }) {
  return (
    <div className={small ? styles.smallCat : styles.cat} aria-hidden="true">
      <Cat mascot="atum" mood="happy" size="82%" animated={false} label="" />
      {!small && <Icon name="heart" size={32} className={styles.heart} />}
    </div>
  )
}

export function FeedAtum() {
  const navigate = useNavigate()
  return (
    <main className={styles.screen}>
      <header className={page.topBar}>
        <IconButton icon="chevronLeft" label={t.common.back} onClick={() => navigate('/profil')} />
        <h1 className={page.topTitle}>{t.feed.title}</h1>
        <span aria-hidden="true" />
      </header>
      <div className={styles.content}>
        <FeedCat />
        <div className={styles.copy}>
          <h2 className={page.title}>{t.feed.heading}</h2>
          <p className={styles.body}>{t.feed.body}</p>
        </div>
        <div className={styles.actions}>
          <Button block onClick={() => window.location.assign(SAWERIA_URL)}>
            {t.feed.action}
          </Button>
          <p className={page.small}>{t.feed.optional}</p>
        </div>
      </div>
    </main>
  )
}

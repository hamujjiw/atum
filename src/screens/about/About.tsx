import { CONTACT_EMAIL, SOCIAL_HANDLE, SOCIAL_LINKS, type SocialKey } from '@/domain/feedback'
import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { FeedNote } from '@/components/app/FeedNote'
import page from '@/components/app/Page.module.css'
import { SOCIAL_ICONS } from '@/components/app/socialIcons'
import { Icon, IconButton, Logo, type IconName } from '@/components/ui'
import { audioService } from '@/services'
import { t } from '@/strings'
import { planTexts } from '@/strings/plans'
import styles from './About.module.css'

const LINKS = {
  kanjivg: 'https://kanjivg.tagaini.net',
  ccBySa: 'https://creativecommons.org/licenses/by-sa/3.0/',
  ofl: 'https://openfontlicense.org',
  azureSpeech: 'https://learn.microsoft.com/azure/ai-services/speech-service/text-to-speech',
  azureTerms: 'https://www.microsoft.com/licensing/terms',
  assetLicense: `${import.meta.env.MODE === 'artifact' ? '.' : ''}/licenses/atum-assets.txt`,
  codeLicense: `${import.meta.env.MODE === 'artifact' ? '.' : ''}/licenses/atum-code.txt`,
  reactLicense: 'https://github.com/facebook/react/blob/main/LICENSE',
  routerLicense: 'https://github.com/remix-run/react-router/blob/main/LICENSE.md',
  supabaseLicense: 'https://github.com/supabase/supabase-js/blob/master/LICENSE',
}

type LinkKey = keyof typeof LINKS

const HOW_ICONS: IconName[] = ['book', 'review', 'cards', 'heart']

const PAGES = {
  about: { to: '/tentang', title: t.about.title, icon: 'info' },
  sources: { to: '/tentang/sumber', title: t.about.sourcesTitle, icon: 'book' },
  privacy: { to: '/tentang/privasi', title: t.about.privacyTitle, icon: 'lock' },
  plans: { to: '/beli', title: planTexts.link, icon: 'ticket' },
  terms: { to: '/tentang/syarat', title: planTexts.termsTitle, icon: 'check' },
} satisfies Record<string, { to: string; title: string; icon: IconName }>

type PageKey = keyof typeof PAGES

function AboutLayout({ title, children }: { title: string; children: ReactNode }) {
  const navigate = useNavigate()
  return (
    <div className={styles.screen}>
      <header className={page.topBar}>
        <IconButton icon="chevronLeft" label={t.about.back} onClick={() => navigate(-1)} />
        <h1 className={page.topTitle}>{title}</h1>
        <span aria-hidden="true" />
      </header>
      <main className={styles.body}>{children}</main>
    </div>
  )
}

function SeeAlso({ pages }: { pages: PageKey[] }) {
  return (
    <section className={styles.section} aria-labelledby="lihat-juga">
      <h2 id="lihat-juga" className={styles.heading}>
        {t.about.seeAlso}
      </h2>
      <nav className={styles.rows} aria-labelledby="lihat-juga">
        {pages.map((key) => (
          <Link key={key} to={PAGES[key].to} className={styles.row}>
            <span className={styles.rowIcon} aria-hidden="true">
              <Icon name={PAGES[key].icon} size={20} />
            </span>
            <span className={styles.rowText}>{PAGES[key].title}</span>
            <Icon name="chevronRight" size={20} />
          </Link>
        ))}
      </nav>
    </section>
  )
}

function ContactRow() {
  return (
    <a href={`mailto:${CONTACT_EMAIL}`} className={styles.row}>
      <span className={styles.rowIcon} aria-hidden="true">
        <Icon name="mail" size={20} />
      </span>
      <span className={styles.rowText}>{CONTACT_EMAIL}</span>
      <Icon name="chevronRight" size={20} />
    </a>
  )
}

/** Tentang atum: apa itu, cara belajarnya, urutan materi, gratis, dan isi versi ini. */
export function About() {
  return (
    <AboutLayout title={t.about.title}>
      <div className={styles.brand}>
        <Logo size="lg" />
        <span className={page.small}>
          {t.about.version(__APP_VERSION__)}, {t.about.updated(new Date(__APP_BUILT_AT__))}
        </span>
      </div>

      <section className={styles.section} aria-labelledby="apa-itu">
        <h2 id="apa-itu" className={styles.heading}>
          {t.about.whatTitle}
        </h2>
        {t.about.whatBody.map((paragraph) => (
          <p key={paragraph} className={styles.text}>
            {paragraph}
          </p>
        ))}
      </section>

      <section className={styles.section} aria-labelledby="cara">
        <h2 id="cara" className={styles.heading}>
          {t.about.howTitle}
        </h2>
        <ul className={styles.how}>
          {t.about.how.map((item, index) => (
            <li key={item.title} className={styles.howItem}>
              <span className={styles.howIcon} aria-hidden="true">
                <Icon name={HOW_ICONS[index] ?? 'star'} size={22} />
              </span>
              <span className={styles.howText}>
                <span className={styles.howTitle}>{item.title}</span>
                <span className={styles.howBody}>{item.body}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section} aria-labelledby="urutan">
        <h2 id="urutan" className={styles.heading}>
          {t.about.curriculumTitle}
        </h2>
        <ul className={styles.curriculumCards}>
          {t.about.curriculumBody.map((paragraph, index) => (
            <li key={paragraph} className={styles.curriculumCard}>
              <span className={styles.curriculumBadge} aria-hidden="true">
                {index + 1}
              </span>
              <p className={styles.text}>{paragraph}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.freeCard} aria-labelledby="gratis">
        <h2 id="gratis" className={styles.heading}>
          {t.about.freeTitle}
        </h2>
        <p className={styles.text}>{t.about.freeBody}</p>
      </section>

      <FeedNote source="about" text={t.feed.body} />

      <section className={styles.section} aria-labelledby="versi">
        <h2 id="versi" className={styles.heading}>
          {t.about.releaseTitle}
        </h2>
        <ul className={styles.checks}>
          {t.about.release.map((line) => (
            <li key={line}>
              <Icon name="check" size={18} strokeWidth={3} />
              {line}
            </li>
          ))}
        </ul>
        <p className={page.small}>{t.about.releaseNext}</p>
      </section>

      <section className={styles.section} aria-labelledby="kontak">
        <h2 id="kontak" className={styles.heading}>
          {t.about.contactTitle}
        </h2>
        <p className={styles.text}>{t.about.contactBody}</p>
        <div className={styles.rows}>
          <ContactRow />
        </div>
      </section>

      <section className={styles.section} aria-labelledby="ikuti">
        <h2 id="ikuti" className={styles.heading}>
          {t.about.followTitle}
        </h2>
        <p className={styles.text}>{t.about.followBody}</p>
        <div className={styles.rows}>
          {(Object.keys(SOCIAL_LINKS) as SocialKey[]).map((key) => (
            <a
              key={key}
              href={SOCIAL_LINKS[key]}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.row}
            >
              <span className={styles.rowIcon} aria-hidden="true">
                <Icon name={SOCIAL_ICONS[key]} size={20} />
              </span>
              <span className={styles.rowText}>
                {t.about.social[key]} {SOCIAL_HANDLE}
              </span>
              <Icon name="chevronRight" size={20} />
            </a>
          ))}
        </div>
      </section>

      <SeeAlso pages={['sources', 'privacy', 'plans', 'terms']} />
      <p className={styles.footer}>{t.about.copyright}</p>
    </AboutLayout>
  )
}

/** Semua karya yang dipakai beserta pembuat, lisensi, dan perubahannya. */
export function AboutSources() {
  const fields = t.about.fields
  // Rekaman Azure jadi suara utama; suara perangkat hanya cadangan.
  const sources = [
    ...t.about.sources,
    ...(audioService.voiceCredit ? [t.about.voicePack] : []),
    t.about.voiceDevice,
  ]
  return (
    <AboutLayout title={t.about.sourcesTitle}>
      <p className={styles.lead}>{t.about.sourcesIntro}</p>

      <ul className={styles.sources}>
        {sources.map((source) => (
          <li key={source.title} className={styles.source}>
            <h2 className={styles.sourceTitle}>{source.title}</h2>
            <dl className={styles.facts}>
              <div>
                <dt>{fields.use}</dt>
                <dd>{source.use}</dd>
              </div>
              <div>
                <dt>{fields.by}</dt>
                <dd>{source.by}</dd>
              </div>
              <div>
                <dt>{fields.license}</dt>
                <dd>{source.license}</dd>
              </div>
              {'changes' in source && typeof source.changes === 'string' && (
                <div>
                  <dt>{fields.changes}</dt>
                  <dd>{source.changes}</dd>
                </div>
              )}
            </dl>
            {'links' in source && (
              <div className={styles.links}>
                {(source.links as readonly LinkKey[]).map((key) => (
                  <a key={key} href={LINKS[key]} target="_blank" rel="noopener noreferrer">
                    {t.about.links[key]}
                  </a>
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>

      <SeeAlso pages={['about', 'privacy']} />
    </AboutLayout>
  )
}

/** Data apa yang disimpan, di mana, dan cara menghapusnya. */
export function AboutPrivacy() {
  return (
    <AboutLayout title={t.about.privacyTitle}>
      <section className={styles.summary} aria-label={t.about.privacySummary}>
        <span className={styles.summaryIcon} aria-hidden="true">
          <Icon name="lock" size={26} />
        </span>
        <p className={styles.summaryText}>{t.about.privacySummary}</p>
        <ul className={styles.facts2}>
          {t.about.privacyFacts.map((fact) => (
            <li key={fact}>
              <Icon name="check" size={16} strokeWidth={3} />
              {fact}
            </li>
          ))}
        </ul>
      </section>

      <dl className={styles.entries}>
        {t.about.privacy.map((entry) => (
          <div key={entry.title} className={styles.entry}>
            <dt>{entry.title}</dt>
            <dd>{entry.body}</dd>
          </div>
        ))}
      </dl>
      <p className={styles.footer}>{t.about.privacyEffective}</p>

      <SeeAlso pages={['about', 'sources']} />
    </AboutLayout>
  )
}

/** Syarat pembelian paket, pengembalian dana, dan kontak. */
export function AboutTerms() {
  return (
    <AboutLayout title={planTexts.termsTitle}>
      <dl className={styles.entries}>
        {planTexts.terms.map((entry) => (
          <div key={entry.title} className={styles.entry}>
            <dt>{entry.title}</dt>
            <dd>{entry.body}</dd>
          </div>
        ))}
      </dl>

      <section className={styles.section} aria-labelledby="kontak">
        <h2 id="kontak" className={styles.heading}>
          {t.about.contactTitle}
        </h2>
        <div className={styles.rows}>
          <ContactRow />
        </div>
      </section>

      <SeeAlso pages={['plans', 'privacy', 'about']} />
    </AboutLayout>
  )
}

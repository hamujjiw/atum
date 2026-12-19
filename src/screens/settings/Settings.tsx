import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import page from '@/components/app/Page.module.css'
import { Segmented, Switch } from '@/components/app/Segmented'
import { DeleteAccountModal, SignOutModal } from '@/components/app/SignOutModal'
import { Button, Cat, Icon, IconButton, type IconName } from '@/components/ui'
import { applyPreset, demoEnabled } from '@/demo/applyPreset'
import { course } from '@/services/local/contentService'
import { DemoPresets } from '@/demo/DemoPresets'
import { DemoReturn } from '@/demo/DemoReturn'
import { REASONS, type Reason } from '@/domain/focus'
import { DAILY_GOALS, type DailyGoal } from '@/domain/goals'
import { CONTACT_EMAIL } from '@/domain/feedback'
import { FeedbackForm } from '@/components/app/FeedbackForm'
import { dashboardShortcutUrl } from '@/domain/adminDashboardHost'
import { JAPAN_SEASONS, japanSeason, type Season } from '@/domain/japanSeason'
import { cleanNickname, NICKNAME_MAX } from '@/domain/nickname'
import { kanaPassed } from '@/domain/kanaGate'
import { firstOpenPlacementIndex } from '@/domain/cityPlacement'
import { pawEvidence } from '@/domain/paw01'
import { InstallSheet } from '@/components/app/InstallSheet'
import { useAdmin, useDemoTools } from '@/hooks/useAdmin'
import { useDevicePref } from '@/hooks/useDevicePref'
import { useAppState } from '@/hooks/useAppState'
import { useDeviceVoice } from '@/hooks/useDeviceVoice'
import { useInstallPrompt } from '@/hooks/useInstallPrompt'
import { useLetters } from '@/hooks/useLetters'
import { prefetchSupportMilestone } from '@/hooks/useSupportMilestone'
import { aidOn } from '@/hooks/useReadingAid'
import { cx } from '@/lib/cx'
import {
  audioService,
  authService,
  LOCALES,
  localeService,
  progressService,
  type Locale,
} from '@/services'
import type { ThemeMode, VoiceSource } from '@/services/types'
import { t } from '@/strings'
import { AdminRetention } from './AdminRetention'
import { ChangeEmailSheet } from './ChangeEmailSheet'
import styles from './Settings.module.css'

const THEME_OPTIONS: ThemeMode[] = ['system', 'light', 'dark']
const VOICE_OPTIONS: VoiceSource[] = ['recorded', 'device']
/** Contoh kalimat saat jenis suara diganti, supaya bedanya langsung terdengar. */
// Harus kalimat dari materi supaya punya rekaman.
const VOICE_SAMPLE = 'はじめまして。リナです。'

const TOGGLES: {
  key: 'autoAudio' | 'sfx' | 'music' | 'haptics'
  icon: IconName
  tone: string
}[] = [
  { key: 'autoAudio', icon: 'volume', tone: 'blue' },
  { key: 'sfx', icon: 'music', tone: 'gold' },
  { key: 'music', icon: 'headphones', tone: 'green' },
  { key: 'haptics', icon: 'vibrate', tone: 'purple' },
]

function NicknameField({ name }: { name: string }) {
  const [draft, setDraft] = useState(name)
  const latest = useRef(draft)
  useEffect(() => {
    latest.current = draft
  }, [draft])
  // Safari tidak memindahkan fokus saat tombol diklik, jadi isian bisa hilang tanpa blur.
  useEffect(
    () => () => {
      if (latest.current === name) return
      const next = cleanNickname(latest.current)
      if (next) void progressService.setDisplayName(next)
    },
    [name],
  )
  const save = () => {
    if (draft === name) return
    const next = cleanNickname(draft)
    if (next) void progressService.setDisplayName(next)
    setDraft(next || name)
  }
  return (
    <label className={styles.nickname}>
      <span className="sr-only">{t.settings.nickname}</span>
      <input
        className={styles.nicknameInput}
        value={draft}
        maxLength={NICKNAME_MAX}
        autoComplete="nickname"
        enterKeyHint="done"
        onChange={(event) => setDraft(event.target.value)}
        onBlur={save}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.nativeEvent.isComposing) event.currentTarget.blur()
        }}
      />
      <Icon name="pencil" size={18} className={styles.chevron} />
    </label>
  )
}

function ContactRow() {
  const [copied, setCopied] = useState(false)
  return (
    <div className={page.row}>
      <span className={styles.contactIcon} aria-hidden="true">
        <Icon name="mail" size={22} />
      </span>
      <a href={`mailto:${CONTACT_EMAIL}`} className={cx(page.grow, styles.contactText)}>
        <span className={styles.contactTitle}>{t.settings.contactTitle}</span>
        <span className={styles.contactEmail}>{CONTACT_EMAIL}</span>
      </a>
      <IconButton
        icon={copied ? 'check' : 'cards'}
        label={copied ? t.settings.copied : t.settings.copyEmail}
        onClick={() => {
          void navigator.clipboard?.writeText(CONTACT_EMAIL).then(() => setCopied(true))
        }}
      />
    </div>
  )
}

export function Settings() {
  const navigate = useNavigate()
  const { auth, user, progress } = useAppState()
  const [signOutOpen, setSignOutOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [installOpen, setInstallOpen] = useState(false)
  const [emailOpen, setEmailOpen] = useState(false)
  const { mode: installMode, install: installApp } = useInstallPrompt()
  const settings = user?.settings
  const goal = user?.onboarding?.dailyGoal ?? 2
  const reason = user?.onboarding?.reason
  const linked = auth.status === 'linked' && user?.provider
  const deviceVoice = useDeviceVoice()
  const admin = useAdmin()
  const [allLearned, setAllLearned] = useDevicePref('adminAllLearned')
  const [season, setSeason] = useState<Season>(() => japanSeason())
  const { letters } = useLetters()
  const demoTools = useDemoTools()
  const canFindLevel =
    (admin || kanaPassed(progress.kana)) &&
    firstOpenPlacementIndex(
      (pawId) =>
        progress.units[pawId]?.status === 'completed' ||
        Boolean(pawEvidence(progress, 'palm', pawId)),
    ) !== -1

  return (
    <div className={styles.screen}>
      <header className={page.topBar}>
        <IconButton
          icon="chevronLeft"
          label={t.settings.back}
          onClick={() => navigate('/profil')}
        />
        <h1 className={page.topTitle}>{t.settings.title}</h1>
        <span aria-hidden="true" />
      </header>

      <main className={styles.body}>
        {linked && (
          <>
            <h2 className={page.section}>{t.settings.profile}</h2>
            <div className={page.list}>
              <div className={cx(page.row, page.stack)}>
                <span>{t.settings.nickname}</span>
                <NicknameField key={user.displayName} name={user.displayName ?? ''} />
              </div>
            </div>
          </>
        )}

        <h2 className={page.section}>{t.settings.learning}</h2>
        <div className={page.list}>
          <div className={cx(page.row, page.stack)}>
            <span>{t.settings.goal}</span>
            <Segmented<DailyGoal>
              label={t.settings.goal}
              value={goal}
              options={DAILY_GOALS.map((value) => ({ value, label: t.settings.goalNames[value] }))}
              onChange={(value) => void progressService.setDailyGoal(value)}
            />
          </div>
          {reason && (
            <div className={cx(page.row, page.stack)}>
              <span className={page.grow}>{t.focus.settingTitle}</span>
              <Segmented<Reason>
                label={t.focus.settingTitle}
                value={reason}
                variant="tight"
                options={REASONS.map((value) => ({ value, label: t.focus.reasons[value] }))}
                onChange={(value) => void progressService.setReason(value)}
              />
            </div>
          )}
          <div className={page.row}>
            <span className={cx(styles.icon, styles.purple)} aria-hidden="true">
              <Icon name="blocks" size={20} />
            </span>
            <span className={page.grow}>
              <span>{t.settings.romaji}</span>
            </span>
            <Switch
              checked={aidOn(settings?.romaji)}
              label={t.settings.romaji}
              onChange={(value) =>
                void progressService.updateSettings({ romaji: value ? 'always' : 'never' })
              }
            />
          </div>
          {TOGGLES.map((toggle) => (
            <div key={toggle.key} className={page.row}>
              <span className={cx(styles.icon, styles[toggle.tone])}>
                <Icon name={toggle.icon} size={20} />
              </span>
              <span className={page.grow}>
                <span>{t.settings[toggle.key]}</span>
                {toggle.key === 'haptics' && !audioService.hapticsSupported && (
                  <span className={page.small}>{t.settings.hapticsUnsupported}</span>
                )}
              </span>
              <Switch
                checked={settings?.[toggle.key] ?? true}
                label={t.settings[toggle.key]}
                onChange={(value) => void progressService.updateSettings({ [toggle.key]: value })}
              />
            </div>
          ))}
          <div className={cx(page.row, page.stack)}>
            <span className={page.grow}>
              <span>{t.settings.voice}</span>
              {!deviceVoice && <span className={page.small}>{t.settings.voiceNoDevice}</span>}
            </span>
            {deviceVoice && (
              <Segmented<VoiceSource>
                label={t.settings.voice}
                value={settings?.voice ?? 'recorded'}
                options={VOICE_OPTIONS.map((value) => ({
                  value,
                  label: t.settings.voiceModes[value],
                }))}
                onChange={(value) => {
                  void progressService.updateSettings({ voice: value }).then(() => {
                    audioService.play(VOICE_SAMPLE)
                  })
                }}
              />
            )}
          </div>
          {canFindLevel && (
            <button
              type="button"
              className={cx(page.row, page.rowButton)}
              onClick={() => navigate('/tes', { state: { returnTo: '/pengaturan' } })}
            >
              <span className={cx(styles.icon, styles.blue)} aria-hidden="true">
                <Icon name="flag" size={20} />
              </span>
              <span className={page.grow}>
                <span>{t.kanaGate.findLevel}</span>
                <span className={page.small}>{t.settings.placementHint}</span>
              </span>
              <Icon name="chevronRight" size={20} className={styles.chevron} />
            </button>
          )}
        </div>

        <h2 className={page.section}>{t.settings.appearance}</h2>
        <div className={page.list}>
          <div className={cx(page.row, page.stack)}>
            <span className={page.grow}>{t.language.label}</span>
            <Segmented<Locale>
              label={t.language.label}
              value={localeService.locale}
              options={LOCALES.map((value) => ({ value, label: t.language.setting[value] }))}
              onChange={(value) => localeService.set(value)}
            />
          </div>
          <div className={cx(page.row, page.stack)}>
            <span className={page.grow}>{t.settings.theme}</span>
            <Segmented<ThemeMode>
              label={t.settings.theme}
              value={settings?.theme ?? 'light'}
              options={THEME_OPTIONS.map((value) => ({
                value,
                label: t.settings.themeModes[value],
              }))}
              onChange={(value) => void progressService.updateSettings({ theme: value })}
            />
          </div>
        </div>

        <h2 className={page.section}>{t.settings.account}</h2>
        <div className={page.list}>
          {linked ? (
            <div className={page.row}>
              <Cat face size={36} animated={false} label="" />
              <span className={page.grow}>
                <span>{t.settings.accountLinked(t.profile.provider[linked])}</span>
                {user.email && <span className={page.small}>{user.email}</span>}
              </span>
              <span className={cx(page.chip, styles.active)}>{t.settings.accountActive}</span>
            </div>
          ) : (
            <div className={cx(page.row, styles.guestRow)}>
              <span className={page.grow}>{t.settings.accountGuest}</span>
              <Button
                className={styles.smallButton}
                onClick={() => navigate('/masuk?mode=daftar&dari=%2Fpengaturan')}
              >
                {t.settings.linkAccount}
              </Button>
            </div>
          )}
          {linked === 'email' && (
            <button
              type="button"
              className={cx(page.row, page.rowButton)}
              onClick={() => setEmailOpen(true)}
            >
              <Icon name="mail" size={20} />
              <span className={page.grow}>{t.settings.changeEmail}</span>
              <Icon name="chevronRight" size={20} className={styles.chevron} />
            </button>
          )}
          <button
            type="button"
            className={cx(page.row, page.rowButton, styles.danger)}
            onClick={() => setSignOutOpen(true)}
          >
            <Icon name="logOut" size={20} />
            {t.settings.signOut}
          </button>
          {authService.cloud && auth.uid && (
            <button
              type="button"
              className={cx(page.row, page.rowButton, styles.danger)}
              onClick={() => setDeleteOpen(true)}
            >
              <Icon name="trash" size={20} />
              {t.settings.deleteAccount}
            </button>
          )}
        </div>

        {admin && (
          <>
            <h2 className={page.section}>{t.settings.admin}</h2>
            <section className={styles.demo}>
              <span className={page.small}>{t.settings.adminBody}</span>
              <div className={styles.adminToggle}>
                <span className={page.grow}>{t.settings.adminAllLearned}</span>
                <Switch
                  checked={allLearned}
                  label={t.settings.adminAllLearned}
                  onChange={setAllLearned}
                />
              </div>
              <h3 className={styles.adminTitle}>{t.seasons.preview}</h3>
              <Segmented<Season>
                label={t.seasons.preview}
                value={season}
                options={JAPAN_SEASONS.map((value) => ({
                  value,
                  label: t.seasons.names[value],
                }))}
                onChange={setSeason}
              />
              <div className={styles.demoLinks}>
                <Button variant="secondary" onClick={() => navigate(`/mulai?season=${season}`)}>
                  {t.seasons.welcome}
                </Button>
                <Button variant="secondary" onClick={() => navigate(`/profil?season=${season}`)}>
                  {t.seasons.profile}
                </Button>
              </div>
              <h3 className={styles.adminTitle}>{t.settings.adminChats}</h3>
              <div className={styles.adminChats}>
                {course.stages
                  .flatMap((stage) => stage.units)
                  .map((unit) => (
                    <button
                      key={unit.id}
                      type="button"
                      className={styles.adminChat}
                      onClick={() => navigate(`/ngobrol?unit=${unit.id}`)}
                    >
                      {t.settings.adminChatUnit(unit.code)}
                    </button>
                  ))}
              </div>
              <h3 className={styles.adminTitle}>{t.settings.adminLetters}</h3>
              <div className={styles.adminChats}>
                {letters.map((letter) => (
                  <button
                    key={letter.id}
                    type="button"
                    className={styles.adminChat}
                    onClick={() => navigate(`/surat/${letter.id}`)}
                  >
                    {letter.id}
                  </button>
                ))}
              </div>
              <AdminRetention />
              <div className={styles.demoLinks}>
                <Button
                  variant="secondary"
                  onClick={() =>
                    window.open(dashboardShortcutUrl(), '_blank', 'noopener,noreferrer')
                  }
                >
                  {t.settings.adminDashboardOpen}
                </Button>
                <Button variant="secondary" onClick={() => navigate('/admin/saran')}>
                  {t.settings.adminFeedbackOpen}
                </Button>
              </div>
            </section>
          </>
        )}

        {demoTools && (
          <>
            <h2 className={page.section}>{t.settings.demo}</h2>
            <section className={styles.demo} data-dev-tools="">
              <DemoReturn />
              <span className={page.small}>{t.settings.demoBody}</span>
              <DemoPresets />
              <div className={styles.demoLinks}>
                <Button variant="secondary" onClick={() => navigate('/demo/animasi')}>
                  {t.settings.animShowcase}
                </Button>
                <Button variant="secondary" onClick={() => navigate('/gerak-kucing')}>
                  {t.settings.catLab}
                </Button>
                {demoEnabled && (
                  <Button
                    variant="ghost"
                    className={styles.dangerText}
                    onClick={() => {
                      applyPreset('baru')
                      navigate('/', { replace: true })
                    }}
                  >
                    {t.settings.reset}
                  </Button>
                )}
              </div>
              <span className={page.micro}>
                {demoEnabled ? t.settings.demoNote : t.settings.adminDemoNote}
              </span>
            </section>
          </>
        )}

        <h2 className={page.section}>{t.settings.about}</h2>
        <div className={page.list}>
          {installMode && (
            <button
              type="button"
              className={cx(page.row, page.rowButton)}
              onClick={() => {
                if (installMode === 'ios') setInstallOpen(true)
                else void installApp()
              }}
            >
              <span className={cx(styles.icon, styles.blue)}>
                <Icon name="download" size={20} />
              </span>
              <span className={page.grow}>
                <span>{t.settings.install}</span>
                <span className={page.small}>{t.settings.installHint}</span>
              </span>
              <Icon name="chevronRight" size={20} className={styles.chevron} />
            </button>
          )}
          {(
            [
              [t.settings.aboutTitle, '/tentang'],
              [t.settings.sourcesTitle, '/tentang/sumber'],
              [t.settings.privacyTitle, '/tentang/privasi'],
            ] as const
          ).map(([label, to]) => (
            <button
              key={to}
              type="button"
              className={cx(page.row, page.rowButton)}
              onClick={() => navigate(to)}
            >
              <span className={page.grow}>{label}</span>
              <Icon name="chevronRight" size={20} className={styles.chevron} />
            </button>
          ))}
        </div>

        <h2 className={page.section}>{t.settings.feedback}</h2>
        <div className={page.list}>
          <FeedbackForm className={cx(page.row, page.stack)} />
        </div>

        <h2 className={page.section}>{t.settings.help}</h2>
        <div className={page.list}>
          <button
            type="button"
            className={cx(page.row, page.rowButton)}
            onPointerEnter={() => prefetchSupportMilestone()}
            onFocus={() => prefetchSupportMilestone()}
            onClick={() => navigate('/feed-atum', { state: { fromPreview: true } })}
          >
            <span className={styles.contactIcon} aria-hidden="true">
              <Icon name="heart" size={22} />
            </span>
            <span className={page.grow}>
              <span>{t.feed.title}</span>
              <span className={page.small}>{t.feed.entry}</span>
            </span>
            <Icon name="chevronRight" size={20} className={styles.chevron} />
          </button>
          <button
            type="button"
            className={cx(page.row, page.rowButton)}
            onClick={() => {
              navigate(admin || kanaPassed(progress.kana) ? '/belajar' : '/kana', {
                state: { startTour: true },
              })
            }}
          >
            <span className={styles.contactIcon} aria-hidden="true">
              <Icon name="map" size={22} />
            </span>
            <span className={page.grow}>{t.settings.tour}</span>
            <Icon name="chevronRight" size={20} className={styles.chevron} />
          </button>
          <ContactRow />
        </div>
      </main>

      <SignOutModal open={signOutOpen} onClose={() => setSignOutOpen(false)} />
      <DeleteAccountModal open={deleteOpen} onClose={() => setDeleteOpen(false)} />
      <InstallSheet open={installOpen} onClose={() => setInstallOpen(false)} />
      {linked === 'email' && (
        <ChangeEmailSheet
          open={emailOpen}
          currentEmail={user?.email ?? ''}
          onClose={() => setEmailOpen(false)}
        />
      )}
    </div>
  )
}

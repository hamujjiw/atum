import { useState } from 'react'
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
import { useAdmin, useDemoTools } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useDeviceVoice } from '@/hooks/useDeviceVoice'
import { furiganaMode } from '@/hooks/useReadingAid'
import { useStats } from '@/hooks/useStats'
import { cx } from '@/lib/cx'
import {
  audioService,
  authService,
  LOCALES,
  localeService,
  progressService,
  type Locale,
} from '@/services'
import type { RomajiAid, Settings as SettingsDoc, ThemeMode, VoiceSource } from '@/services/types'
import { t } from '@/strings'
import styles from './Settings.module.css'

const ROMAJI_OPTIONS: RomajiAid[] = ['auto', 'always', 'never']
const FURIGANA_OPTIONS: RomajiAid[] = ['always', 'never']
const THEME_OPTIONS: ThemeMode[] = ['system', 'light', 'dark']
const VOICE_OPTIONS: VoiceSource[] = ['recorded', 'device']
/** Contoh kalimat saat jenis suara diganti, supaya bedanya langsung terdengar. */
// Harus kalimat dari materi supaya punya rekaman.
const VOICE_SAMPLE = 'はじめまして。リナです。'

const TOGGLES: {
  key: Exclude<keyof SettingsDoc, 'furigana' | 'romaji' | 'theme' | 'voice'>
  icon: IconName
  tone: string
}[] = [
  { key: 'autoAudio', icon: 'volume', tone: 'blue' },
  { key: 'sfx', icon: 'music', tone: 'gold' },
  { key: 'music', icon: 'headphones', tone: 'green' },
  { key: 'haptics', icon: 'vibrate', tone: 'purple' },
]

export function Settings() {
  const navigate = useNavigate()
  const { auth, user } = useAppState()
  const { cat } = useStats()
  const [signOutOpen, setSignOutOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const settings = user?.settings
  const goal = user?.onboarding?.dailyGoal ?? 2
  const reason = user?.onboarding?.reason
  const linked = auth.status === 'linked' && user?.provider
  const deviceVoice = useDeviceVoice()
  const admin = useAdmin()
  const demoTools = useDemoTools()

  return (
    <div className={styles.screen}>
      <header className={styles.top}>
        <IconButton
          icon="chevronLeft"
          label={t.settings.back}
          onClick={() => navigate('/profil')}
        />
        <h1 className={styles.title}>{t.settings.title}</h1>
      </header>

      <main className={styles.body}>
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
              <span className={page.grow}>
                <span>{t.focus.settingTitle}</span>
                <span className={page.small}>{t.focus.settingBody}</span>
              </span>
              <Segmented<Reason>
                label={t.focus.settingTitle}
                value={reason}
                options={REASONS.map((value) => ({ value, label: t.focus.reasons[value] }))}
                onChange={(value) => void progressService.setReason(value)}
              />
            </div>
          )}
          <div className={cx(page.row, page.stack)}>
            <span className={page.grow}>
              <span>{t.settings.romaji}</span>
              <span className={page.small}>{t.settings.romajiBody}</span>
            </span>
            <Segmented<RomajiAid>
              label={t.settings.romaji}
              value={settings?.romaji ?? 'auto'}
              options={ROMAJI_OPTIONS.map((value) => ({
                value,
                label: t.settings.romajiModes[value],
              }))}
              onChange={(value) => void progressService.updateSettings({ romaji: value })}
            />
          </div>
          {TOGGLES.map((toggle) => (
            <div key={toggle.key} className={page.row}>
              <span className={cx(styles.icon, styles[toggle.tone])}>
                <Icon name={toggle.icon} size={20} />
              </span>
              <span className={page.grow}>
                <span>{t.settings[toggle.key]}</span>
                {toggle.key === 'music' && (
                  <span className={page.small}>{t.settings.musicBody}</span>
                )}
                {toggle.key === 'haptics' && (
                  <span className={page.small}>
                    {audioService.hapticsSupported
                      ? t.settings.hapticsBody
                      : t.settings.hapticsUnsupported}
                  </span>
                )}
              </span>
              <Switch
                checked={settings?.[toggle.key] ?? toggle.key === 'music'}
                label={t.settings[toggle.key]}
                onChange={(value) => void progressService.updateSettings({ [toggle.key]: value })}
              />
            </div>
          ))}
          <div className={cx(page.row, page.stack)}>
            <span className={page.grow}>
              <span>{t.settings.voice}</span>
              <span className={page.small}>
                {deviceVoice ? t.settings.voiceBody(deviceVoice) : t.settings.voiceNoDevice}
              </span>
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
          <div className={cx(page.row, page.stack)}>
            <span className={page.grow}>
              <span>{t.settings.furigana}</span>
              <span className={page.small}>{t.settings.furiganaBody}</span>
            </span>
            <Segmented<RomajiAid>
              label={t.settings.furigana}
              value={furiganaMode(settings?.furigana)}
              options={FURIGANA_OPTIONS.map((value) => ({
                value,
                label: t.settings.romajiModes[value],
              }))}
              onChange={(value) => void progressService.updateSettings({ furigana: value })}
            />
          </div>
        </div>

        <h2 className={page.section}>{t.settings.appearance}</h2>
        <div className={page.list}>
          <div className={cx(page.row, page.stack)}>
            <span className={page.grow}>
              <span>{t.language.label}</span>
              <span className={page.small}>{t.language.body}</span>
            </span>
            <Segmented<Locale>
              label={t.language.label}
              value={localeService.locale}
              options={LOCALES.map((value) => ({ value, label: t.language.names[value] }))}
              onChange={(value) => localeService.set(value)}
            />
          </div>
          <div className={cx(page.row, page.stack)}>
            <span className={page.grow}>
              <span>{t.settings.theme}</span>
              <span className={page.small}>{t.settings.themeBody}</span>
            </span>
            <Segmented<ThemeMode>
              label={t.settings.theme}
              value={settings?.theme ?? 'system'}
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
              <Cat stage={cat.stage} face size={36} animated={false} label="" />
              <span className={page.grow}>
                <span>
                  {t.settings.accountLinked(t.profile.provider[linked], user.displayName ?? '')}
                </span>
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
            </section>
          </>
        )}

        {demoTools && (
          <>
            <h2 className={page.section}>{t.settings.demo}</h2>
            <section className={styles.demo}>
              <DemoReturn />
              <span className={page.small}>{t.settings.demoBody}</span>
              <DemoPresets />
              <div className={styles.demoLinks}>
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
      </main>

      <SignOutModal open={signOutOpen} onClose={() => setSignOutOpen(false)} />
      <DeleteAccountModal open={deleteOpen} onClose={() => setDeleteOpen(false)} />
    </div>
  )
}

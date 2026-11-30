import { backfillPawSrs, store } from '@/services/local/store'
import { presetState, type Preset } from './presets'

/** Preset mengganti data di perangkat. Dari akun admin, statusnya dicatat supaya menu admin tetap tampil. */
export function applyPreset(preset: Preset, admin = false) {
  const state = backfillPawSrs(presetState(preset))
  store.replace(admin ? { ...state, demo: { ...state.demo, admin: true } } : state)
}

export function clearDemoStatus() {
  store.setState((state) => ({ ...state, demo: { homeStatus: 'normal' } }))
}

export const demoEnabled =
  import.meta.env.DEV ||
  import.meta.env.VITE_E2E === '1' ||
  import.meta.env.VITE_DEMO === '1' ||
  import.meta.env.VITE_DEMO_MODE === 'true' ||
  (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('demo') === '1')

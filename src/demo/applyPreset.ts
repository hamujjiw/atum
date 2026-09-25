import { store } from '@/services/local/store'
import { presetState, type Preset } from './presets'

export function applyPreset(preset: Preset) {
  store.replace(presetState(preset))
}

export function clearDemoStatus() {
  store.setState((state) => ({ ...state, demo: { homeStatus: 'normal' } }))
}

export const demoEnabled =
  import.meta.env.DEV ||
  import.meta.env.VITE_DEMO === '1' ||
  (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('demo') === '1')

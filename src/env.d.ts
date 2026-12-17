declare const __APP_VERSION__: string
declare const __MAINTENANCE_LOCK__: boolean

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string
  readonly VITE_GOOGLE_CLIENT_ID?: string
  readonly VITE_DEMO?: string
  readonly VITE_DEMO_MODE?: string
  readonly VITE_E2E?: string
}

declare module 'virtual:atum-en-dict/*' {
  const dictionary: Readonly<Record<string, string>>
  export default dictionary
}

declare module 'virtual:atum-voice-index/*' {
  export const speaker: string
  export const urls: Readonly<Record<string, string>>
  export const clips: Readonly<Record<string, readonly [number, number, number]>>
}

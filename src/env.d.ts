declare const __APP_VERSION__: string
declare const __APP_BUILT_AT__: string
declare const __MAINTENANCE_LOCK__: boolean

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string
  readonly VITE_GOOGLE_CLIENT_ID?: string
  readonly VITE_GOOGLE_IOS_CLIENT_ID?: string
  /** Kunci situs Cloudflare Turnstile (publik). Kosong berarti tanpa pengecekan bot. */
  readonly VITE_TURNSTILE_SITE_KEY?: string
  readonly VITE_APPLE_SIGN_IN?: string
  readonly VITE_VOICE_ORIGIN?: string
  readonly VITE_ASSET_ORIGIN?: string
  readonly VITE_PUBLIC_ORIGIN?: string
  readonly VITE_DEMO?: string
  readonly VITE_DEMO_MODE?: string
  readonly VITE_E2E?: string
}

declare module 'virtual:atum-en-dict/*' {
  const dictionary: Readonly<Record<string, string>>
  export default dictionary
}

declare module 'virtual:atum-story-titles' {
  const titles: Readonly<Record<string, string>>
  export default titles
}

declare module 'virtual:atum-voice-index/*' {
  export const speaker: string
  export const urls: Readonly<Record<string, string>>
  export const clips: Readonly<Record<string, readonly [number, number, number]>>
}

declare module 'virtual:atum-voice-loader' {
  import type { VoiceBucket } from '@/domain/voiceBuckets'
  export interface VoiceBucketModule {
    readonly speaker: string
    readonly urls: Readonly<Record<string, string>>
    readonly clips: Readonly<Record<string, readonly [number, number, number]>>
  }
  export const VOICE_BUCKET_URLS: Readonly<Record<VoiceBucket, string>> | null
  export function loadVoiceBucket(bucket: VoiceBucket): Promise<VoiceBucketModule>
}

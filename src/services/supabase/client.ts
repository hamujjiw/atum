import { createClient } from '@supabase/supabase-js'
import type { Database } from './database'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

/**
 * Klien Supabase untuk akun dan simpanan progres. Kosong kalau alamat atau kuncinya tidak diisi, dan di
 * pratinjau artifact (login Google tidak bisa berjalan di dalam bingkai claude.ai); saat kosong aplikasi
 * memakai akun simulasi di perangkat.
 */
export const supabase =
  url && key && import.meta.env.MODE !== 'artifact'
    ? createClient<Database>(url, key, {
        auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true },
      })
    : null

export type SupabaseClient = NonNullable<typeof supabase>

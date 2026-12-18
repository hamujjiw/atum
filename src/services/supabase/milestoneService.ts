import { parseSupportMilestone, type SupportMilestone } from '@/domain/supportMilestone'
import { hasSupabaseConfig, supabaseKey, supabaseUrl } from './config'

const DEFAULT_SLUG = 'mobile'

/** Membaca ringkasan publik milestone dukungan langsung lewat REST tanpa memuat SDK Supabase. */
export async function fetchSupportMilestone(slug = DEFAULT_SLUG): Promise<SupportMilestone | null> {
  if (!hasSupabaseConfig || !supabaseUrl || !supabaseKey) return null
  const endpoint = `${supabaseUrl.replace(/\/$/, '')}/rest/v1/support_milestone_public?select=slug,percent,support_count,steps&slug=eq.${encodeURIComponent(slug)}&limit=1`
  try {
    const response = await fetch(endpoint, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        Accept: 'application/json',
      },
    })
    if (!response.ok) return null
    const rows: unknown = await response.json()
    return Array.isArray(rows) ? parseSupportMilestone(rows[0]) : null
  } catch {
    return null
  }
}

/** Berlangganan pembaruan langsung ringkasan milestone khusus saat `/feed-atum` aktif dan terlihat. */
export function subscribeSupportMilestone(
  slug: string,
  onUpdate: (milestone: SupportMilestone) => void,
): () => void {
  if (!hasSupabaseConfig) return () => {}
  let closed = false
  let remove: (() => void) | null = null

  void import('./client')
    .then(({ supabase }) => {
      if (closed || !supabase) return
      try {
        const channel = supabase
          .channel(`support-milestone:${slug}`)
          .on(
            'postgres_changes',
            {
              event: '*',
              schema: 'public',
              table: 'support_milestone_public',
              filter: `slug=eq.${slug}`,
            },
            (payload) => {
              const parsed = parseSupportMilestone(payload.new)
              if (parsed) onUpdate(parsed)
            },
          )
          .subscribe()
        remove = () => {
          void supabase.removeChannel(channel)
        }
      } catch {
        remove = null
      }
    })
    .catch(() => {
      // Abaikan galat saat memuat klien Supabase; muat ulang lewat REST tetap berjalan.
    })

  return () => {
    closed = true
    const stop = remove
    remove = null
    try {
      stop?.()
    } catch {
      // Abaikan galat saat menutup kanal yang belum tersambung.
    }
  }
}

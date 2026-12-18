import { parseSupportMilestone, type SupportMilestone } from '@/domain/supportMilestone'
import { supabase } from './client'

const DEFAULT_SLUG = 'mobile'

/** Membaca ringkasan publik milestone dukungan (tanpa nominal rupiah). */
export async function fetchSupportMilestone(slug = DEFAULT_SLUG): Promise<SupportMilestone | null> {
  if (!supabase) return null
  try {
    const { data, error } = await supabase
      .from('support_milestone_public')
      .select('slug, percent, support_count, steps')
      .eq('slug', slug)
      .maybeSingle()
    if (error || !data) return null
    return parseSupportMilestone(data)
  } catch {
    return null
  }
}

/** Berlangganan pembaruan langsung ringkasan milestone khusus saat `/feed-atum` aktif dan terlihat. */
export function subscribeSupportMilestone(
  slug: string,
  onUpdate: (milestone: SupportMilestone) => void,
): () => void {
  const client = supabase
  if (!client) return () => {}
  try {
    const channel = client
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
    return () => {
      try {
        void client.removeChannel(channel)
      } catch {
        // Abaikan galat saat menutup kanal yang belum tersambung.
      }
    }
  } catch {
    return () => {}
  }
}

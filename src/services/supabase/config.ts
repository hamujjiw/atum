export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
export const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

/** Benar bila URL dan kunci publik Supabase tersedia dan bukan pratinjau artifact. */
export const hasSupabaseConfig = Boolean(
  supabaseUrl && supabaseKey && import.meta.env.MODE !== 'artifact',
)

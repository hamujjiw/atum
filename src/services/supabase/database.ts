// Dibuat dari skema Supabase (generate_typescript_types). Perbarui setelah menambah migrasi.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '14.5'
  }
  public: {
    Tables: {
      buku_paw_downloads: {
        Row: {
          created_at: string
          id: number
          paw_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: never
          paw_id: string
          user_id?: string
        }
        Update: Partial<Database['public']['Tables']['buku_paw_downloads']['Insert']>
        Relationships: []
      }
      client_errors: {
        Row: {
          app_version: string
          created_at: string
          id: number
          kind: string
          message: string
          route: string
        }
        Insert: {
          app_version?: string
          created_at?: string
          id?: never
          kind: string
          message: string
          route?: string
        }
        Update: Partial<Database['public']['Tables']['client_errors']['Insert']>
        Relationships: []
      }
      content_reports: {
        Row: {
          app_version: string
          context: string
          created_at: string
          id: string
          kind: string
          locale: string
          note: string
          question_id: string
          question_text: string
          user_id: string
        }
        Insert: {
          app_version?: string
          context?: string
          created_at?: string
          id?: string
          kind: string
          locale?: string
          note?: string
          question_id: string
          question_text?: string
          user_id?: string
        }
        Update: Partial<Database['public']['Tables']['content_reports']['Insert']>
        Relationships: []
      }
      feedback: {
        Row: {
          app_version: string
          created_at: string
          id: string
          locale: string
          note: string
          user_id: string | null
        }
        Insert: {
          app_version?: string
          created_at?: string
          id?: string
          locale?: string
          note: string
          user_id?: string | null
        }
        Update: Partial<Database['public']['Tables']['feedback']['Insert']>
        Relationships: []
      }
      admins: {
        Row: {
          created_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: Partial<Database['public']['Tables']['admins']['Insert']>
        Relationships: []
      }
      login_events: {
        Row: {
          id: number
          logged_in_at: string
          provider: string
          user_id: string
        }
        Insert: {
          id?: never
          logged_in_at?: string
          provider?: string
          user_id: string
        }
        Update: Partial<Database['public']['Tables']['login_events']['Insert']>
        Relationships: []
      }
      saweria_donations: {
        Row: {
          amount_net: number
          amount_raw: number
          created_at: string
          currency: string
          donated_at: string
          id: number
          message: string
          saweria_id: string
          source: string
          supporter_label: string
        }
        Insert: {
          amount_net: number
          amount_raw: number
          created_at?: string
          currency?: string
          donated_at: string
          id?: never
          message?: string
          saweria_id: string
          source?: string
          supporter_label?: string
        }
        Update: Partial<Database['public']['Tables']['saweria_donations']['Insert']>
        Relationships: []
      }
      poll_answers: {
        Row: {
          app_version: string
          chat: string
          created_at: string
          feature: string
          feature_other: string
          id: string
          last_paw: string | null
          level: string
          locale: string
          note: string
          poll: string
          price: string
          streak: number
          user_id: string | null
        }
        Insert: {
          app_version?: string
          chat: string
          feature: string
          feature_other?: string
          last_paw?: string | null
          level: string
          locale?: string
          note?: string
          poll: string
          price: string
          streak?: number
        }
        Update: Partial<Database['public']['Tables']['poll_answers']['Insert']>
        Relationships: []
      }
      support_milestone_public: {
        Row: {
          percent: number
          slug: string
          steps: Json
          support_count: number
          updated_at: string
        }
        Insert: {
          percent?: number
          slug: string
          steps?: Json
          support_count?: number
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['support_milestone_public']['Insert']>
        Relationships: []
      }
      profiles: {
        Row: {
          badges: Json
          closet: Json
          content_version: number
          costume: string | null
          created_at: string
          display_name: string | null
          history: Json
          id: string
          mascot: string
          onboarding: Json | null
          provider: string | null
          settings: Json
          stats: Json
          updated_at: string
        }
        Insert: {
          badges?: Json
          closet?: Json
          content_version?: number
          costume?: string | null
          created_at?: string
          display_name?: string | null
          history?: Json
          id: string
          mascot?: string
          onboarding?: Json | null
          provider?: string | null
          settings?: Json
          stats?: Json
          updated_at?: string
        }
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>
        Relationships: []
      }
      progress: {
        Row: {
          guest_lesson_used: boolean
          last_accuracy: number | null
          lessons: Json
          placement: Json | null
          units: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          guest_lesson_used?: boolean
          last_accuracy?: number | null
          lessons?: Json
          placement?: Json | null
          units?: Json
          updated_at?: string
          user_id: string
        }
        Update: Partial<Database['public']['Tables']['progress']['Insert']>
        Relationships: []
      }
      srs: {
        Row: {
          items: Json
          kanji: Json
          updated_at: string
          user_id: string
          words: Json
        }
        Insert: {
          items?: Json
          kanji?: Json
          updated_at?: string
          user_id: string
          words?: Json
        }
        Update: Partial<Database['public']['Tables']['srs']['Insert']>
        Relationships: []
      }
    }
    Views: { [_ in never]: never }
    Functions: {
      admin_add_manual_donation: {
        Args: {
          p_amount_idr: number
          p_donated_at?: string
          p_message?: string
          p_reference?: string | null
          p_supporter_label?: string
        }
        Returns: number
      }
      admin_dash_buku_paw: { Args: { p_days?: number }; Returns: Json }
      admin_dash_poll: { Args: { p_slug: string }; Returns: Json }
      admin_set_poll_window: {
        Args: { p_ends_at: string | null; p_slug: string; p_starts_at: string | null }
        Returns: undefined
      }
      admin_dash_health: {
        Args: {
          p_days?: number
          p_dir?: string
          p_page?: number
          p_page_size?: number
          p_search?: string
          p_sort?: string
        }
        Returns: Json
      }
      admin_dash_latsol: { Args: { p_days?: number }; Returns: Json }
      admin_dash_logins: {
        Args: {
          p_days?: number
          p_dir?: string
          p_page?: number
          p_page_size?: number
          p_search?: string
          p_sort?: string
        }
        Returns: Json
      }
      admin_dash_overview: { Args: { p_days?: number }; Returns: Json }
      admin_dash_progress: { Args: { p_days?: number }; Returns: Json }
      admin_dash_saweria: {
        Args: {
          p_days?: number
          p_dir?: string
          p_page?: number
          p_page_size?: number
          p_search?: string
          p_sort?: string
        }
        Returns: Json
      }
      admin_retention: { Args: never; Returns: Json }
      delete_account: { Args: never; Returns: undefined }
      email_signup_open: { Args: never; Returns: boolean }
      sync_pull: { Args: { p_uid: string }; Returns: Json }
      announcement_done: {
        Args: { p_id: string; p_cta?: boolean; p_answer?: number | null; p_plan?: number }
        Returns: undefined
      }
      announcement_votes: { Args: { p_id: string }; Returns: Json }
      admin_announcements: { Args: never; Returns: Json }
      admin_create_announcement: { Args: { p: Json; p_emails?: string[] }; Returns: number }
      admin_set_announcement_active: {
        Args: { p_id: string; p_active: boolean }
        Returns: undefined
      }
      admin_event_paused: { Args: never; Returns: boolean }
      admin_event_pause: { Args: { p_paused: boolean }; Returns: undefined }
      access_public: { Args: never; Returns: Json }
      access_mine: { Args: never; Returns: Json }
      purchase_mine: { Args: never; Returns: Json }
      admin_purchases: { Args: { p_invoice?: string | null }; Returns: Json }
      admin_purchase_refund: { Args: { p_invoice: string }; Returns: undefined }
      admin_access: { Args: never; Returns: Json }
      admin_access_set: {
        Args: { p_lock_at: string | null; p_shop: boolean }
        Returns: undefined
      }
      admin_access_grant: {
        Args: { p_email: string; p_kind: string; p_months?: number | null }
        Returns: string | null
      }
      admin_access_revoke: { Args: { p_email: string; p_kind: string }; Returns: number }
      rank_state: { Args: { p_level?: string | null }; Returns: Json }
      rank_join: { Args: { p_name: string; p_level?: string | null }; Returns: Json }
      rank_leave: { Args: never; Returns: undefined }
      admin_rank: { Args: never; Returns: Json }
      admin_rank_hide: { Args: { p_ref: string; p_hidden: boolean }; Returns: undefined }
      sync_push: { Args: { p_profile: Json; p_progress: Json; p_srs: Json }; Returns: undefined }
      poll_pending: { Args: { p_slug: string }; Returns: boolean }
      _poll_open: { Args: { p_slug: string }; Returns: boolean }
    }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}

// Dibuat dari skema Supabase (generate_typescript_types). Perbarui setelah menambah migrasi.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: '14.5'
  }
  public: {
    Tables: {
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
      admin_retention: { Args: never; Returns: Json }
      delete_account: { Args: never; Returns: undefined }
    }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}

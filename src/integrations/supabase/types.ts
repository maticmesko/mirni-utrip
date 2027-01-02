export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      cara_usage: {
        Row: {
          day: string
          messages: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          day?: string
          messages?: number
          user_id: string
        }
        Update: {
          day?: string
          messages?: number
          user_id?: string
        }
        Relationships: []
      }
      completed_sessions: {
        Row: {
          completed_at: string
          content_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          content_id: string
          id?: string
          user_id: string
        }
        Update: {
          completed_at?: string
          content_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "completed_sessions_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
        ]
      }
      content_categories: {
        Row: {
          color: string | null
          created_at: string
          id: string
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          id?: string
          name: string
          slug: string
        }
        Update: {
          color?: string | null
          created_at?: string
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      content_items: {
        Row: {
          breath_pattern: number[] | null
          breath_style: string | null
          category: string
          code: string | null
          created_at: string
          day_parts: string[]
          description: string | null
          difficulty: string
          duration_minutes: number
          id: string
          image_key: string | null
          is_featured: boolean
          is_premium: boolean
          media_type: string
          media_url: string | null
          needs: number[]
          subtitle: string | null
          thumbnail_url: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          breath_pattern?: number[] | null
          breath_style?: string | null
          category: string
          code?: string | null
          created_at?: string
          day_parts?: string[]
          description?: string | null
          difficulty?: string
          duration_minutes?: number
          id?: string
          image_key?: string | null
          is_featured?: boolean
          is_premium?: boolean
          media_type?: string
          media_url?: string | null
          needs?: number[]
          subtitle?: string | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          breath_pattern?: number[] | null
          breath_style?: string | null
          category?: string
          code?: string | null
          created_at?: string
          day_parts?: string[]
          description?: string | null
          difficulty?: string
          duration_minutes?: number
          id?: string
          image_key?: string | null
          is_featured?: boolean
          is_premium?: boolean
          media_type?: string
          media_url?: string | null
          needs?: number[]
          subtitle?: string | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      content_variants: {
        Row: {
          content_id: string
          created_at: string
          duration_seconds: number
          id: string
          length: string
          media_url: string
          voice: string
        }
        ComputedFields: never
        Insert: {
          content_id: string
          created_at?: string
          duration_seconds: number
          id?: string
          length: string
          media_url: string
          voice: string
        }
        Update: {
          content_id?: string
          created_at?: string
          duration_seconds?: number
          id?: string
          length?: string
          media_url?: string
          voice?: string
        }
        Relationships: [
          {
            foreignKeyName: "content_variants_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
        ]
      }
      exercises: {
        Row: {
          code: string
          created_at: string
          cue: string | null
          id: string
          instructor: string | null
          media_url: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          cue?: string | null
          id?: string
          instructor?: string | null
          media_url?: string | null
          title: string
        }
        Update: {
          code?: string
          created_at?: string
          cue?: string | null
          id?: string
          instructor?: string | null
          media_url?: string | null
          title?: string
        }
        Relationships: []
      }
      favorites: {
        Row: {
          content_id: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          content_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
        ]
      }
      journal_entries: {
        Row: {
          content: string | null
          created_at: string
          gratitude: string | null
          id: string
          mood: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          created_at?: string
          gratitude?: string | null
          id?: string
          mood?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string | null
          created_at?: string
          gratitude?: string | null
          id?: string
          mood?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          converted_user_id: string | null
          created_at: string
          email: string
          id: string
          onboarding_data: Json | null
          premium_interest: string | null
          premium_interest_at: string | null
          source: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          converted_user_id?: string | null
          created_at?: string
          email: string
          id?: string
          onboarding_data?: Json | null
          premium_interest?: string | null
          premium_interest_at?: string | null
          source?: string
          updated_at?: string
        }
        Update: {
          converted_user_id?: string | null
          created_at?: string
          email?: string
          id?: string
          onboarding_data?: Json | null
          premium_interest?: string | null
          premium_interest_at?: string | null
          source?: string
          updated_at?: string
        }
        Relationships: []
      }
      mood_checkins: {
        Row: {
          control: number | null
          created_at: string
          energy: number | null
          id: string
          mood: string
          note: string | null
          pleasantness: number | null
          recommended_content_id: string | null
          support: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          control?: number | null
          created_at?: string
          energy?: number | null
          id?: string
          mood: string
          note?: string | null
          pleasantness?: number | null
          recommended_content_id?: string | null
          support?: number | null
          user_id: string
        }
        Update: {
          control?: number | null
          created_at?: string
          energy?: number | null
          id?: string
          mood?: string
          note?: string | null
          pleasantness?: number | null
          recommended_content_id?: string | null
          support?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mood_checkins_recommended_content_id_fkey"
            columns: ["recommended_content_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          ai_consent_at: string | null
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          journal_consent_at: string | null
          onboarding_answers: Json | null
          onboarding_completed: boolean
          onboarding_completed_at: string | null
          onboarding_reason: string | null
          onboarding_time_minutes: number | null
          primary_goal: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_consent_at?: string | null
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          journal_consent_at?: string | null
          onboarding_answers?: Json | null
          onboarding_completed?: boolean
          onboarding_completed_at?: string | null
          onboarding_reason?: string | null
          onboarding_time_minutes?: number | null
          primary_goal?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          ai_consent_at?: string | null
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          journal_consent_at?: string | null
          onboarding_answers?: Json | null
          onboarding_completed?: boolean
          onboarding_completed_at?: string | null
          onboarding_reason?: string | null
          onboarding_time_minutes?: number | null
          primary_goal?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      program_days: {
        Row: {
          content_id: string | null
          created_at: string
          day_number: number
          description: string | null
          id: string
          program_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          content_id?: string | null
          created_at?: string
          day_number: number
          description?: string | null
          id?: string
          program_id: string
          title: string
        }
        Update: {
          content_id?: string | null
          created_at?: string
          day_number?: number
          description?: string | null
          id?: string
          program_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "program_days_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "program_days_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "programs"
            referencedColumns: ["id"]
          },
        ]
      }
      program_progress: {
        Row: {
          completed_at: string | null
          completed_days: number
          current_day: number
          id: string
          program_id: string
          started_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          completed_days?: number
          current_day?: number
          id?: string
          program_id: string
          started_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          completed_days?: number
          current_day?: number
          id?: string
          program_id?: string
          started_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "program_progress_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "programs"
            referencedColumns: ["id"]
          },
        ]
      }
      programs: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_premium: boolean
          number_of_days: number
          slug: string | null
          thumbnail_url: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_premium?: boolean
          number_of_days?: number
          slug?: string | null
          thumbnail_url?: string | null
          title: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_premium?: boolean
          number_of_days?: number
          slug?: string | null
          thumbnail_url?: string | null
          title?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          approved: boolean
          comment: string | null
          consent_public: boolean
          created_at: string
          display_name: string | null
          id: string
          place: string | null
          rating: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          approved?: boolean
          comment?: string | null
          consent_public?: boolean
          created_at?: string
          display_name?: string | null
          id?: string
          place?: string | null
          rating: number
          user_id: string
        }
        Update: {
          approved?: boolean
          comment?: string | null
          consent_public?: boolean
          created_at?: string
          display_name?: string | null
          id?: string
          place?: string | null
          rating?: number
          user_id?: string
        }
        Relationships: []
      }
      routine_steps: {
        Row: {
          content_id: string
          exercise_id: string
          id: string
          position: number
          rest_seconds: number
          seconds: number
        }
        ComputedFields: never
        Insert: {
          content_id: string
          exercise_id: string
          id?: string
          position: number
          rest_seconds?: number
          seconds?: number
        }
        Update: {
          content_id?: string
          exercise_id?: string
          id?: string
          position?: number
          rest_seconds?: number
          seconds?: number
        }
        Relationships: [
          {
            foreignKeyName: "routine_steps_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "content_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "routine_steps_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          created_at: string
          expires_at: string | null
          id: string
          plan_type: string
          purchased_at: string | null
          started_at: string
          status: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
          user_id: string
          withdrawal_requested_at: string | null
        }
        ComputedFields: never
        Insert: {
          cancel_at_period_end?: boolean
          created_at?: string
          expires_at?: string | null
          id?: string
          plan_type?: string
          purchased_at?: string | null
          started_at?: string
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id: string
          withdrawal_requested_at?: string | null
        }
        Update: {
          cancel_at_period_end?: boolean
          created_at?: string
          expires_at?: string | null
          id?: string
          plan_type?: string
          purchased_at?: string | null
          started_at?: string
          status?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id?: string
          withdrawal_requested_at?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      osvezi_vsebino: { Args: { _id: string }; Returns: undefined }
      porabi_caro: {
        Args: { _meja: number; _user_id: string }
        Returns: boolean
      }
      vrni_caro: { Args: { _user_id: string }; Returns: undefined }
    }
    Enums: {
      app_role: "user" | "admin"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["user", "admin"],
    },
  },
} as const

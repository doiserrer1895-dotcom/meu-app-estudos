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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      app_area_data: {
        Row: {
          area: string
          atualizado_em: string
          dados: Json
          user_id: string
        }
        Insert: {
          area: string
          atualizado_em?: string
          dados?: Json
          user_id: string
        }
        Update: {
          area?: string
          atualizado_em?: string
          dados?: Json
          user_id?: string
        }
        Relationships: []
      }
      community_daily_totals: {
        Row: {
          minutes: number
          study_date: string
          updated_at: string
          user_id: string
        }
        Insert: {
          minutes: number
          study_date: string
          updated_at?: string
          user_id: string
        }
        Update: {
          minutes?: number
          study_date?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      community_friend_requests: {
        Row: {
          created_at: string
          id: number
          receiver_id: string
          sender_id: string
        }
        Insert: {
          created_at?: string
          id?: never
          receiver_id: string
          sender_id: string
        }
        Update: {
          created_at?: string
          id?: never
          receiver_id?: string
          sender_id?: string
        }
        Relationships: []
      }
      community_friendships: {
        Row: {
          created_at: string
          user_a: string
          user_b: string
        }
        Insert: {
          created_at?: string
          user_a: string
          user_b: string
        }
        Update: {
          created_at?: string
          user_a?: string
          user_b?: string
        }
        Relationships: []
      }
      community_notifications: {
        Row: {
          created_at: string
          id: number
          kind: string
          read_at: string | null
          recipient_id: string
          sender_id: string
        }
        Insert: {
          created_at?: string
          id?: never
          kind: string
          read_at?: string | null
          recipient_id: string
          sender_id: string
        }
        Update: {
          created_at?: string
          id?: never
          kind?: string
          read_at?: string | null
          recipient_id?: string
          sender_id?: string
        }
        Relationships: []
      }
      community_profiles: {
        Row: {
          average_daily_minutes: number
          display_name: string
          evolution_score: number
          exam_name: string
          invite_code: string
          patent: string
          patent_level: number
          streak_days: number
          updated_at: string
          user_id: string
        }
        Insert: {
          average_daily_minutes?: number
          display_name: string
          evolution_score?: number
          exam_name?: string
          invite_code: string
          patent?: string
          patent_level?: number
          streak_days?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          average_daily_minutes?: number
          display_name?: string
          evolution_score?: number
          exam_name?: string
          invite_code?: string
          patent?: string
          patent_level?: number
          streak_days?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      community_sessions: {
        Row: {
          created_at: string
          id: number
          minutes: number
          source_id: string
          started_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: never
          minutes: number
          source_id: string
          started_at: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: never
          minutes?: number
          source_id?: string
          started_at?: string
          user_id?: string
        }
        Relationships: []
      }
      constancia_data: {
        Row: {
          data: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          data?: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          data?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      estudos: {
        Row: {
          atualizado_em: string | null
          dados: Json
          id: string
        }
        Insert: {
          atualizado_em?: string | null
          dados?: Json
          id: string
        }
        Update: {
          atualizado_em?: string | null
          dados?: Json
          id?: string
        }
        Relationships: []
      }
      estudos_backups: {
        Row: {
          atualizado_em: string | null
          backup_date: string
          backup_type: string
          created_at: string
          dados: Json
          id: string
          user_id: string
        }
        Insert: {
          atualizado_em?: string | null
          backup_date: string
          backup_type?: string
          created_at?: string
          dados: Json
          id?: string
          user_id: string
        }
        Update: {
          atualizado_em?: string | null
          backup_date?: string
          backup_type?: string
          created_at?: string
          dados?: Json
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      question_bank_data: {
        Row: {
          data: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          data: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          data?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      sleep_data: {
        Row: {
          data: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          data?: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          data?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      community_platform_stats: { Args: never; Returns: Json }
      community_remove_friend: {
        Args: { p_friend_id: string }
        Returns: undefined
      }
      community_respond_request: {
        Args: { p_accept: boolean; p_request_id: number }
        Returns: undefined
      }
      community_send_cheer: {
        Args: { p_friend_id: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const

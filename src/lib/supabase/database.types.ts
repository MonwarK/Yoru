// Generated from the live Supabase schema (project "yoru"). Do not edit by hand.
// Regenerate with: npx supabase gen types typescript --project-id blgaexaceqmryuohmrfd > src/lib/supabase/database.types.ts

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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      achievements: {
        Row: {
          description: string
          goal: number
          icon: string
          id: string
          metric: Database["public"]["Enums"]["achievement_metric"]
          name: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          description: string
          goal: number
          icon: string
          id: string
          metric: Database["public"]["Enums"]["achievement_metric"]
          name: string
          sort_order?: number
        }
        Update: {
          description?: string
          goal?: number
          icon?: string
          id?: string
          metric?: Database["public"]["Enums"]["achievement_metric"]
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      activities: {
        Row: {
          anime_id: number
          created_at: string
          episode: number | null
          id: string
          kind: Database["public"]["Enums"]["activity_kind"]
          like_count: number
          note: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          anime_id: number
          created_at?: string
          episode?: number | null
          id?: string
          kind: Database["public"]["Enums"]["activity_kind"]
          like_count?: number
          note?: string
          user_id: string
        }
        Update: {
          anime_id?: number
          created_at?: string
          episode?: number | null
          id?: string
          kind?: Database["public"]["Enums"]["activity_kind"]
          like_count?: number
          note?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "activities_anime_id_fkey"
            columns: ["anime_id"]
            isOneToOne: false
            referencedRelation: "anime"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activities_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      activity_likes: {
        Row: {
          activity_id: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_id: string
          created_at?: string
          user_id?: string
        }
        Update: {
          activity_id?: string
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "activity_likes_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_likes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      anime: {
        Row: {
          average_score: number | null
          banner_image: string | null
          color: string | null
          cover_image: string
          episodes: number | null
          format: string | null
          genres: string[]
          id: number
          is_adult: boolean
          season_year: number | null
          status: string | null
          synced_at: string
          title: string
          title_native: string | null
          title_romaji: string
        }
        ComputedFields: never
        Insert: {
          average_score?: number | null
          banner_image?: string | null
          color?: string | null
          cover_image: string
          episodes?: number | null
          format?: string | null
          genres?: string[]
          id: number
          is_adult?: boolean
          season_year?: number | null
          status?: string | null
          synced_at?: string
          title: string
          title_native?: string | null
          title_romaji: string
        }
        Update: {
          average_score?: number | null
          banner_image?: string | null
          color?: string | null
          cover_image?: string
          episodes?: number | null
          format?: string | null
          genres?: string[]
          id?: number
          is_adult?: boolean
          season_year?: number | null
          status?: string | null
          synced_at?: string
          title?: string
          title_native?: string | null
          title_romaji?: string
        }
        Relationships: []
      }
      episode_progress: {
        Row: {
          anime_id: number
          completed: boolean
          duration_seconds: number | null
          episode: number
          position_seconds: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          anime_id: number
          completed?: boolean
          duration_seconds?: number | null
          episode: number
          position_seconds?: number
          updated_at?: string
          user_id?: string
        }
        Update: {
          anime_id?: number
          completed?: boolean
          duration_seconds?: number | null
          episode?: number
          position_seconds?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "episode_progress_anime_id_fkey"
            columns: ["anime_id"]
            isOneToOne: false
            referencedRelation: "anime"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "episode_progress_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      friendships: {
        Row: {
          addressee_id: string
          created_at: string
          id: string
          requester_id: string
          responded_at: string | null
          status: Database["public"]["Enums"]["friendship_status"]
        }
        ComputedFields: never
        Insert: {
          addressee_id: string
          created_at?: string
          id?: string
          requester_id?: string
          responded_at?: string | null
          status?: Database["public"]["Enums"]["friendship_status"]
        }
        Update: {
          addressee_id?: string
          created_at?: string
          id?: string
          requester_id?: string
          responded_at?: string | null
          status?: Database["public"]["Enums"]["friendship_status"]
        }
        Relationships: [
          {
            foreignKeyName: "friendships_addressee_id_fkey"
            columns: ["addressee_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "friendships_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      library_entries: {
        Row: {
          anime_id: number
          completed_at: string | null
          created_at: string
          is_favorite: boolean
          progress: number
          rewatch_count: number
          score: number | null
          started_at: string | null
          status: Database["public"]["Enums"]["library_status"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          anime_id: number
          completed_at?: string | null
          created_at?: string
          is_favorite?: boolean
          progress?: number
          rewatch_count?: number
          score?: number | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["library_status"]
          updated_at?: string
          user_id?: string
        }
        Update: {
          anime_id?: number
          completed_at?: string | null
          created_at?: string
          is_favorite?: boolean
          progress?: number
          rewatch_count?: number
          score?: number | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["library_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "library_entries_anime_id_fkey"
            columns: ["anime_id"]
            isOneToOne: false
            referencedRelation: "anime"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "library_entries_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          activity_visibility: Database["public"]["Enums"]["visibility"]
          avatar_color: string
          avatar_url: string | null
          bio: string
          created_at: string
          display_name: string
          favorite_genre: string | null
          handle: string
          id: string
          profile_visibility: Database["public"]["Enums"]["visibility"]
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activity_visibility?: Database["public"]["Enums"]["visibility"]
          avatar_color?: string
          avatar_url?: string | null
          bio?: string
          created_at?: string
          display_name: string
          favorite_genre?: string | null
          handle: string
          id?: string
          profile_visibility?: Database["public"]["Enums"]["visibility"]
          status?: string
          updated_at?: string
        }
        Update: {
          activity_visibility?: Database["public"]["Enums"]["visibility"]
          avatar_color?: string
          avatar_url?: string | null
          bio?: string
          created_at?: string
          display_name?: string
          favorite_genre?: string | null
          handle?: string
          id?: string
          profile_visibility?: Database["public"]["Enums"]["visibility"]
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_achievements: {
        Row: {
          achievement_id: string
          unlocked_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          achievement_id: string
          unlocked_at?: string
          user_id: string
        }
        Update: {
          achievement_id?: string
          unlocked_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_achievements_achievement_id_fkey"
            columns: ["achievement_id"]
            isOneToOne: false
            referencedRelation: "achievements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_achievements_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_blocks: {
        Row: {
          blocked_id: string
          blocker_id: string
          created_at: string
        }
        ComputedFields: never
        Insert: {
          blocked_id: string
          blocker_id?: string
          created_at?: string
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_blocks_blocked_id_fkey"
            columns: ["blocked_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_blocks_blocker_id_fkey"
            columns: ["blocker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_preferences: {
        Row: {
          audio_language: string | null
          auto_next_episode: boolean
          autoplay: boolean
          playback_rate: number
          show_adult_content: boolean
          skip_intro: boolean
          subtitle_language: string | null
          title_language: Database["public"]["Enums"]["title_language"]
          updated_at: string
          user_id: string
          volume: number
        }
        ComputedFields: never
        Insert: {
          audio_language?: string | null
          auto_next_episode?: boolean
          autoplay?: boolean
          playback_rate?: number
          show_adult_content?: boolean
          skip_intro?: boolean
          subtitle_language?: string | null
          title_language?: Database["public"]["Enums"]["title_language"]
          updated_at?: string
          user_id?: string
          volume?: number
        }
        Update: {
          audio_language?: string | null
          auto_next_episode?: boolean
          autoplay?: boolean
          playback_rate?: number
          show_adult_content?: boolean
          skip_intro?: boolean
          subtitle_language?: string | null
          title_language?: Database["public"]["Enums"]["title_language"]
          updated_at?: string
          user_id?: string
          volume?: number
        }
        Relationships: [
          {
            foreignKeyName: "user_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      achievement_progress: {
        Args: { target: string }
        Returns: {
          achievement_id: string
          current: number
          description: string
          goal: number
          icon: string
          name: string
          unlocked_at: string
        }[]
      }
    }
    Enums: {
      achievement_metric:
        | "episodes_watched"
        | "movies_completed"
        | "series_completed"
        | "genres_explored"
      activity_kind: "started" | "watched" | "completed"
      friendship_status: "pending" | "accepted"
      library_status:
        | "watching"
        | "completed"
        | "planned"
        | "paused"
        | "dropped"
      title_language: "english" | "romaji" | "native"
      visibility: "public" | "friends" | "private"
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
      achievement_metric: [
        "episodes_watched",
        "movies_completed",
        "series_completed",
        "genres_explored",
      ],
      activity_kind: ["started", "watched", "completed"],
      friendship_status: ["pending", "accepted"],
      library_status: ["watching", "completed", "planned", "paused", "dropped"],
      title_language: ["english", "romaji", "native"],
      visibility: ["public", "friends", "private"],
    },
  },
} as const

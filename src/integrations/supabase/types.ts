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
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          message: string
          name: string
          resolved: boolean
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          message: string
          name: string
          resolved?: boolean
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          message?: string
          name?: string
          resolved?: boolean
        }
        Relationships: []
      }
      donations: {
        Row: {
          address: string | null
          category: Database["public"]["Enums"]["donation_category"]
          condition: string | null
          created_at: string
          description: string | null
          donor_id: string
          id: string
          images: string[] | null
          lat: number
          lng: number
          pickup_notes: string | null
          quantity: number
          radius_km: number
          status: Database["public"]["Enums"]["donation_status"]
          title: string
          updated_at: string
          video_url: string | null
        }
        Insert: {
          address?: string | null
          category: Database["public"]["Enums"]["donation_category"]
          condition?: string | null
          created_at?: string
          description?: string | null
          donor_id: string
          id?: string
          images?: string[] | null
          lat: number
          lng: number
          pickup_notes?: string | null
          quantity?: number
          radius_km?: number
          status?: Database["public"]["Enums"]["donation_status"]
          title: string
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          address?: string | null
          category?: Database["public"]["Enums"]["donation_category"]
          condition?: string | null
          created_at?: string
          description?: string | null
          donor_id?: string
          id?: string
          images?: string[] | null
          lat?: number
          lng?: number
          pickup_notes?: string | null
          quantity?: number
          radius_km?: number
          status?: Database["public"]["Enums"]["donation_status"]
          title?: string
          updated_at?: string
          video_url?: string | null
        }
        Relationships: []
      }
      matches: {
        Row: {
          created_at: string
          distance_km: number | null
          donation_id: string | null
          donor_accepted: boolean
          donor_id: string
          id: string
          initiated_by: string | null
          receiver_accepted: boolean
          receiver_id: string
          request_id: string | null
          score: number
          status: Database["public"]["Enums"]["match_status"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          distance_km?: number | null
          donation_id?: string | null
          donor_accepted?: boolean
          donor_id: string
          id?: string
          initiated_by?: string | null
          receiver_accepted?: boolean
          receiver_id: string
          request_id?: string | null
          score?: number
          status?: Database["public"]["Enums"]["match_status"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          distance_km?: number | null
          donation_id?: string | null
          donor_accepted?: boolean
          donor_id?: string
          id?: string
          initiated_by?: string | null
          receiver_accepted?: boolean
          receiver_id?: string
          request_id?: string | null
          score?: number
          status?: Database["public"]["Enums"]["match_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "matches_donation_id_fkey"
            columns: ["donation_id"]
            isOneToOne: false
            referencedRelation: "donations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "requests"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          link: string | null
          read: boolean
          title: string
          type: string
          user_id: string
        }
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          link?: string | null
          read?: boolean
          title: string
          type?: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          link?: string | null
          read?: boolean
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          city: string | null
          created_at: string
          default_lat: number | null
          default_lng: number | null
          email: string | null
          email_verified: boolean
          full_name: string | null
          id: string
          is_donor: boolean
          is_receiver: boolean
          phone: string | null
          preferred_language: string
          state: string | null
          total_donations: number
          total_received: number
          trust_score: number
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          created_at?: string
          default_lat?: number | null
          default_lng?: number | null
          email?: string | null
          email_verified?: boolean
          full_name?: string | null
          id: string
          is_donor?: boolean
          is_receiver?: boolean
          phone?: string | null
          preferred_language?: string
          state?: string | null
          total_donations?: number
          total_received?: number
          trust_score?: number
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          city?: string | null
          created_at?: string
          default_lat?: number | null
          default_lng?: number | null
          email?: string | null
          email_verified?: boolean
          full_name?: string | null
          id?: string
          is_donor?: boolean
          is_receiver?: boolean
          phone?: string | null
          preferred_language?: string
          state?: string | null
          total_donations?: number
          total_received?: number
          trust_score?: number
          updated_at?: string
        }
        Relationships: []
      }
      requests: {
        Row: {
          address: string | null
          category: Database["public"]["Enums"]["donation_category"]
          created_at: string
          description: string | null
          id: string
          lat: number
          lng: number
          quantity: number
          radius_km: number
          receiver_id: string
          status: Database["public"]["Enums"]["request_status"]
          title: string
          updated_at: string
          urgency: Database["public"]["Enums"]["urgency_level"]
        }
        Insert: {
          address?: string | null
          category: Database["public"]["Enums"]["donation_category"]
          created_at?: string
          description?: string | null
          id?: string
          lat: number
          lng: number
          quantity?: number
          radius_km?: number
          receiver_id: string
          status?: Database["public"]["Enums"]["request_status"]
          title: string
          updated_at?: string
          urgency?: Database["public"]["Enums"]["urgency_level"]
        }
        Update: {
          address?: string | null
          category?: Database["public"]["Enums"]["donation_category"]
          created_at?: string
          description?: string | null
          id?: string
          lat?: number
          lng?: number
          quantity?: number
          radius_km?: number
          receiver_id?: string
          status?: Database["public"]["Enums"]["request_status"]
          title?: string
          updated_at?: string
          urgency?: Database["public"]["Enums"]["urgency_level"]
        }
        Relationships: []
      }
      reviews: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          match_id: string | null
          rating: number
          reviewee_id: string
          reviewer_id: string
        }
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          match_id?: string | null
          rating: number
          reviewee_id: string
          reviewer_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          match_id?: string | null
          rating?: number
          reviewee_id?: string
          reviewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      success_stories: {
        Row: {
          created_at: string
          id: string
          image_url: string | null
          match_id: string | null
          published: boolean
          story: string
          title: string
        }
        Insert: {
          created_at?: string
          id?: string
          image_url?: string | null
          match_id?: string | null
          published?: boolean
          story: string
          title: string
        }
        Update: {
          created_at?: string
          id?: string
          image_url?: string | null
          match_id?: string | null
          published?: boolean
          story?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "success_stories_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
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
      public_profiles: {
        Row: {
          avatar_url: string | null
          city: string | null
          full_name: string | null
          id: string | null
          state: string | null
          total_donations: number | null
          total_received: number | null
          trust_score: number | null
        }
        Insert: {
          avatar_url?: string | null
          city?: string | null
          full_name?: string | null
          id?: string | null
          state?: string | null
          total_donations?: number | null
          total_received?: number | null
          trust_score?: number | null
        }
        Update: {
          avatar_url?: string | null
          city?: string | null
          full_name?: string | null
          id?: string | null
          state?: string | null
          total_donations?: number | null
          total_received?: number | null
          trust_score?: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      accept_match: {
        Args: { _match_id: string }
        Returns: {
          created_at: string
          distance_km: number | null
          donation_id: string | null
          donor_accepted: boolean
          donor_id: string
          id: string
          initiated_by: string | null
          receiver_accepted: boolean
          receiver_id: string
          request_id: string | null
          score: number
          status: Database["public"]["Enums"]["match_status"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "matches"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      auto_match_donation: { Args: { _donation_id: string }; Returns: number }
      auto_match_request: { Args: { _request_id: string }; Returns: number }
      get_donations_feed: {
        Args: never
        Returns: {
          category: Database["public"]["Enums"]["donation_category"]
          city: string
          created_at: string
          description: string
          donor_id: string
          id: string
          images: string[]
          quantity: number
          radius_km: number
          state: string
          status: Database["public"]["Enums"]["donation_status"]
          title: string
        }[]
      }
      get_requests_feed: {
        Args: never
        Returns: {
          category: Database["public"]["Enums"]["donation_category"]
          city: string
          created_at: string
          description: string
          id: string
          radius_km: number
          receiver_id: string
          state: string
          status: Database["public"]["Enums"]["request_status"]
          title: string
          urgency: Database["public"]["Enums"]["urgency_level"]
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      reject_match: {
        Args: { _match_id: string }
        Returns: {
          created_at: string
          distance_km: number | null
          donation_id: string | null
          donor_accepted: boolean
          donor_id: string
          id: string
          initiated_by: string | null
          receiver_accepted: boolean
          receiver_id: string
          request_id: string | null
          score: number
          status: Database["public"]["Enums"]["match_status"]
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "matches"
          isOneToOne: true
          isSetofReturn: false
        }
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
      donation_category:
        | "food"
        | "clothes"
        | "books"
        | "electronics"
        | "furniture"
        | "medical"
        | "toys"
        | "household"
        | "other"
      donation_status:
        | "available"
        | "reserved"
        | "matched"
        | "completed"
        | "cancelled"
      match_status:
        | "pending"
        | "donor_accepted"
        | "receiver_accepted"
        | "mutual_accepted"
        | "rejected"
        | "completed"
      request_status: "open" | "matched" | "fulfilled" | "cancelled"
      urgency_level: "low" | "normal" | "high" | "critical"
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
      app_role: ["admin", "moderator", "user"],
      donation_category: [
        "food",
        "clothes",
        "books",
        "electronics",
        "furniture",
        "medical",
        "toys",
        "household",
        "other",
      ],
      donation_status: [
        "available",
        "reserved",
        "matched",
        "completed",
        "cancelled",
      ],
      match_status: [
        "pending",
        "donor_accepted",
        "receiver_accepted",
        "mutual_accepted",
        "rejected",
        "completed",
      ],
      request_status: ["open", "matched", "fulfilled", "cancelled"],
      urgency_level: ["low", "normal", "high", "critical"],
    },
  },
} as const

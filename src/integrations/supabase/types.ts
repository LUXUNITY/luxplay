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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      baby_soft_play_availability: {
        Row: {
          booked_count: number
          session_date: string
          session_time: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          booked_count?: number
          session_date: string
          session_time: string
          updated_at?: string
        }
        Update: {
          booked_count?: number
          session_date?: string
          session_time?: string
          updated_at?: string
        }
        Relationships: []
      }
      baby_soft_play_bookings: {
        Row: {
          amount_paid: number
          booking_code: string
          checked_in: boolean
          checked_in_at: string | null
          created_at: string
          currency: string
          id: string
          parent_email: string
          parent_name: string
          parent_phone: string | null
          session_date: string
          session_time: string
          stripe_session_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_paid?: number
          booking_code: string
          checked_in?: boolean
          checked_in_at?: string | null
          created_at?: string
          currency?: string
          id?: string
          parent_email: string
          parent_name: string
          parent_phone?: string | null
          session_date: string
          session_time: string
          stripe_session_id: string
          user_id?: string | null
        }
        Update: {
          amount_paid?: number
          booking_code?: string
          checked_in?: boolean
          checked_in_at?: string | null
          created_at?: string
          currency?: string
          id?: string
          parent_email?: string
          parent_name?: string
          parent_phone?: string | null
          session_date?: string
          session_time?: string
          stripe_session_id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      checkout_claims: {
        Row: {
          claim_hash: string | null
          created_at: string
          order_id: string
        }
        ComputedFields: never
        Insert: {
          claim_hash?: string | null
          created_at?: string
          order_id: string
        }
        Update: {
          claim_hash?: string | null
          created_at?: string
          order_id?: string
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      giveaway_entries: {
        Row: {
          created_at: string
          email: string
          giveaway: string
          id: string
          marketing_consent: boolean
          parent_name: string
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          giveaway?: string
          id?: string
          marketing_consent?: boolean
          parent_name: string
          phone?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          giveaway?: string
          id?: string
          marketing_consent?: boolean
          parent_name?: string
          phone?: string | null
        }
        Relationships: []
      }
      loyalty_redemptions: {
        Row: {
          booking_code: string
          created_at: string
          id: string
          reward_type: string
          session_date: string
          session_time: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          booking_code: string
          created_at?: string
          id?: string
          reward_type?: string
          session_date: string
          session_time: string
          user_id: string
        }
        Update: {
          booking_code?: string
          created_at?: string
          id?: string
          reward_type?: string
          session_date?: string
          session_time?: string
          user_id?: string
        }
        Relationships: []
      }
      loyalty_stamps: {
        Row: {
          booking_code: string | null
          consumed: boolean
          created_at: string
          id: string
          session_date: string | null
          source: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          booking_code?: string | null
          consumed?: boolean
          created_at?: string
          id?: string
          session_date?: string | null
          source?: string
          user_id: string
        }
        Update: {
          booking_code?: string | null
          consumed?: boolean
          created_at?: string
          id?: string
          session_date?: string | null
          source?: string
          user_id?: string
        }
        Relationships: []
      }
      membership_checkins: {
        Row: {
          created_at: string
          id: string
          membership_id: string
          session_date: string
          session_time: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          membership_id: string
          session_date: string
          session_time: string
        }
        Update: {
          created_at?: string
          id?: string
          membership_id?: string
          session_date?: string
          session_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "membership_checkins_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["id"]
          },
        ]
      }
      membership_square_plans: {
        Row: {
          created_at: string
          plan_id: string
          price_pence: number
          tier: string
          variation_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          plan_id: string
          price_pence: number
          tier: string
          variation_id: string
        }
        Update: {
          created_at?: string
          plan_id?: string
          price_pence?: number
          tier?: string
          variation_id?: string
        }
        Relationships: []
      }
      memberships: {
        Row: {
          billing_period: string
          cancel_requested: boolean
          card_on_file: boolean | null
          child_dob: string | null
          child_name: string
          created_at: string
          credits_given: number
          credits_month: string | null
          ended_at: string | null
          id: string
          paid_until: string | null
          parent_email: string
          parent_name: string
          parent_phone: string | null
          pass_code: string
          payment_issue_since: string | null
          square_customer_id: string | null
          square_order_id: string | null
          square_subscription_id: string | null
          status: string
          tier: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          billing_period?: string
          cancel_requested?: boolean
          card_on_file?: boolean | null
          child_dob?: string | null
          child_name: string
          created_at?: string
          credits_given?: number
          credits_month?: string | null
          ended_at?: string | null
          id?: string
          paid_until?: string | null
          parent_email: string
          parent_name: string
          parent_phone?: string | null
          pass_code: string
          payment_issue_since?: string | null
          square_customer_id?: string | null
          square_order_id?: string | null
          square_subscription_id?: string | null
          status?: string
          tier: string
          updated_at?: string
          user_id: string
        }
        Update: {
          billing_period?: string
          cancel_requested?: boolean
          card_on_file?: boolean | null
          child_dob?: string | null
          child_name?: string
          created_at?: string
          credits_given?: number
          credits_month?: string | null
          ended_at?: string | null
          id?: string
          paid_until?: string | null
          parent_email?: string
          parent_name?: string
          parent_phone?: string | null
          pass_code?: string
          payment_issue_since?: string | null
          square_customer_id?: string | null
          square_order_id?: string | null
          square_subscription_id?: string | null
          status?: string
          tier?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          amount_paid: number
          created_at: string
          credits: number
          currency: string
          customer_email: string
          id: string
          package_name: string
          redeemed: boolean
          redeemed_at: string | null
          redemption_code: string
          stripe_session_id: string
        }
        ComputedFields: never
        Insert: {
          amount_paid: number
          created_at?: string
          credits: number
          currency?: string
          customer_email: string
          id?: string
          package_name: string
          redeemed?: boolean
          redeemed_at?: string | null
          redemption_code: string
          stripe_session_id: string
        }
        Update: {
          amount_paid?: number
          created_at?: string
          credits?: number
          currency?: string
          customer_email?: string
          id?: string
          package_name?: string
          redeemed?: boolean
          redeemed_at?: string | null
          redemption_code?: string
          stripe_session_id?: string
        }
        Relationships: []
      }
      soft_play_availability: {
        Row: {
          booked_count: number
          session_date: string
          session_time: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          booked_count?: number
          session_date: string
          session_time: string
          updated_at?: string
        }
        Update: {
          booked_count?: number
          session_date?: string
          session_time?: string
          updated_at?: string
        }
        Relationships: []
      }
      soft_play_bookings: {
        Row: {
          amount_paid: number
          booking_code: string
          checked_in: boolean
          checked_in_at: string | null
          child_name: string
          created_at: string
          currency: string
          id: string
          parent_email: string
          parent_name: string
          parent_phone: string | null
          session_date: string
          session_time: string
          stripe_session_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_paid?: number
          booking_code: string
          checked_in?: boolean
          checked_in_at?: string | null
          child_name: string
          created_at?: string
          currency?: string
          id?: string
          parent_email: string
          parent_name: string
          parent_phone?: string | null
          session_date: string
          session_time: string
          stripe_session_id: string
          user_id?: string | null
        }
        Update: {
          amount_paid?: number
          booking_code?: string
          checked_in?: boolean
          checked_in_at?: string | null
          child_name?: string
          created_at?: string
          currency?: string
          id?: string
          parent_email?: string
          parent_name?: string
          parent_phone?: string | null
          session_date?: string
          session_time?: string
          stripe_session_id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      winter_giveaway_state: {
        Row: {
          drawn_at: string | null
          friend_children: number | null
          friend_code: string | null
          friend_date: string | null
          friend_email: string | null
          friend_order_id: string | null
          friend_payment_url: string | null
          friend_used_at: string | null
          id: number
          prize_date: string
          winner_entry_id: string | null
        }
        ComputedFields: never
        Insert: {
          drawn_at?: string | null
          friend_children?: number | null
          friend_code?: string | null
          friend_date?: string | null
          friend_email?: string | null
          friend_order_id?: string | null
          friend_payment_url?: string | null
          friend_used_at?: string | null
          id?: number
          prize_date?: string
          winner_entry_id?: string | null
        }
        Update: {
          drawn_at?: string | null
          friend_children?: number | null
          friend_code?: string | null
          friend_date?: string | null
          friend_email?: string | null
          friend_order_id?: string | null
          friend_payment_url?: string | null
          friend_used_at?: string | null
          id?: number
          prize_date?: string
          winner_entry_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "winter_giveaway_state_winner_entry_id_fkey"
            columns: ["winner_entry_id"]
            isOneToOne: false
            referencedRelation: "giveaway_entries"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      draw_winter_winner: { Args: Record<PropertyKey, never>; Returns: string }
      email_queue_dispatch: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      fulfil_winter_family: {
        Args: { p_friend_code?: string; p_order: string; p_rows: Json }
        Returns: {
          amount_paid: number
          booking_code: string
          checked_in: boolean
          checked_in_at: string | null
          child_name: string
          created_at: string
          currency: string
          id: string
          parent_email: string
          parent_name: string
          parent_phone: string | null
          session_date: string
          session_time: string
          stripe_session_id: string
          user_id: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "soft_play_bookings"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
      reserve_winter_friend: {
        Args: {
          p_children: number
          p_code: string
          p_date: string
          p_email: string
        }
        Returns: Json
      }
      winter_availability: {
        Args: Record<PropertyKey, never>
        Returns: {
          booked_count: number
          remaining: number
          session_date: string
        }[]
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

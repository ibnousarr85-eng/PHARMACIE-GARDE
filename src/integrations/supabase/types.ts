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
      clinic_members: {
        Row: {
          clinic_id: string
          created_at: string
          display_name: string
          id: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          clinic_id: string
          created_at?: string
          display_name: string
          id?: string
          status?: string
          user_id: string
        }
        Update: {
          clinic_id?: string
          created_at?: string
          display_name?: string
          id?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "clinic_members_clinic_id_fkey"
            columns: ["clinic_id"]
            isOneToOne: false
            referencedRelation: "clinics"
            referencedColumns: ["id"]
          },
        ]
      }
      clinic_pharmacies: {
        Row: {
          clinic_id: string
          pharmacy_id: string
        }
        ComputedFields: never
        Insert: {
          clinic_id: string
          pharmacy_id: string
        }
        Update: {
          clinic_id?: string
          pharmacy_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "clinic_pharmacies_clinic_id_fkey"
            columns: ["clinic_id"]
            isOneToOne: false
            referencedRelation: "clinics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinic_pharmacies_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "pharmacies"
            referencedColumns: ["id"]
          },
        ]
      }
      clinic_shift_swaps: {
        Row: {
          clinic_id: string
          created_at: string
          id: string
          initiator_accepted_at: string
          initiator_id: string
          offered_shift_id: string
          recipient_accepted_at: string | null
          recipient_id: string
          requested_shift_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          clinic_id: string
          created_at?: string
          id?: string
          initiator_accepted_at?: string
          initiator_id: string
          offered_shift_id: string
          recipient_accepted_at?: string | null
          recipient_id: string
          requested_shift_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Update: {
          clinic_id?: string
          created_at?: string
          id?: string
          initiator_accepted_at?: string
          initiator_id?: string
          offered_shift_id?: string
          recipient_accepted_at?: string | null
          recipient_id?: string
          requested_shift_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "clinic_shift_swaps_clinic_id_fkey"
            columns: ["clinic_id"]
            isOneToOne: false
            referencedRelation: "clinics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinic_shift_swaps_initiator_id_fkey"
            columns: ["initiator_id"]
            isOneToOne: false
            referencedRelation: "clinic_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinic_shift_swaps_offered_shift_id_fkey"
            columns: ["offered_shift_id"]
            isOneToOne: false
            referencedRelation: "clinic_shifts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinic_shift_swaps_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "clinic_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinic_shift_swaps_requested_shift_id_fkey"
            columns: ["requested_shift_id"]
            isOneToOne: false
            referencedRelation: "clinic_shifts"
            referencedColumns: ["id"]
          },
        ]
      }
      clinic_shifts: {
        Row: {
          clinic_id: string
          created_at: string
          ends_at: string
          id: string
          member_id: string
          starts_at: string
        }
        ComputedFields: never
        Insert: {
          clinic_id: string
          created_at?: string
          ends_at: string
          id?: string
          member_id: string
          starts_at: string
        }
        Update: {
          clinic_id?: string
          created_at?: string
          ends_at?: string
          id?: string
          member_id?: string
          starts_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "clinic_shifts_clinic_id_fkey"
            columns: ["clinic_id"]
            isOneToOne: false
            referencedRelation: "clinics"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinic_shifts_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "clinic_members"
            referencedColumns: ["id"]
          },
        ]
      }
      clinics: {
        Row: {
          created_at: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      duty_rotations: {
        Row: {
          checked_at: string | null
          duty_hours: string | null
          ends_at: string
          evidence_key: string
          id: string
          kind: string
          note: string | null
          pharmacy_id: string
          published_hours: string | null
          source: string
          source_url: string | null
          starts_at: string
          validation_status: string
        }
        ComputedFields: never
        Insert: {
          checked_at?: string | null
          duty_hours?: string | null
          ends_at: string
          evidence_key: string
          id?: string
          kind?: string
          note?: string | null
          pharmacy_id: string
          published_hours?: string | null
          source: string
          source_url?: string | null
          starts_at: string
          validation_status?: string
        }
        Update: {
          checked_at?: string | null
          duty_hours?: string | null
          ends_at?: string
          evidence_key?: string
          id?: string
          kind?: string
          note?: string | null
          pharmacy_id?: string
          published_hours?: string | null
          source?: string
          source_url?: string | null
          starts_at?: string
          validation_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "duty_rotations_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "pharmacies"
            referencedColumns: ["id"]
          },
        ]
      }
      medicines: {
        Row: {
          category: string | null
          created_at: string
          created_by: string | null
          dosage: string | null
          form: string | null
          id: string
          name: string
          package: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          created_by?: string | null
          dosage?: string | null
          form?: string | null
          id?: string
          name: string
          package?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string
          created_by?: string | null
          dosage?: string | null
          form?: string | null
          id?: string
          name?: string
          package?: string | null
        }
        Relationships: []
      }
      pharmacies: {
        Row: {
          address: string | null
          checked_at: string | null
          city: string | null
          commune: string | null
          created_at: string
          department: string | null
          duty_publication: string | null
          duty_starts_at: string | null
          habitual_hours: string | null
          id: string
          information_source: string | null
          is_active: boolean
          is_on_duty: boolean
          lat: number
          lng: number
          locality: string | null
          name: string
          on_duty_until: string | null
          opening_hours: string | null
          osm_id: string | null
          owner_id: string | null
          phone: string | null
          region: string | null
          source: string
          updated_at: string
          validation_status: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          checked_at?: string | null
          city?: string | null
          commune?: string | null
          created_at?: string
          department?: string | null
          duty_publication?: string | null
          duty_starts_at?: string | null
          habitual_hours?: string | null
          id?: string
          information_source?: string | null
          is_active?: boolean
          is_on_duty?: boolean
          lat: number
          lng: number
          locality?: string | null
          name: string
          on_duty_until?: string | null
          opening_hours?: string | null
          osm_id?: string | null
          owner_id?: string | null
          phone?: string | null
          region?: string | null
          source?: string
          updated_at?: string
          validation_status?: string
        }
        Update: {
          address?: string | null
          checked_at?: string | null
          city?: string | null
          commune?: string | null
          created_at?: string
          department?: string | null
          duty_publication?: string | null
          duty_starts_at?: string | null
          habitual_hours?: string | null
          id?: string
          information_source?: string | null
          is_active?: boolean
          is_on_duty?: boolean
          lat?: number
          lng?: number
          locality?: string | null
          name?: string
          on_duty_until?: string | null
          opening_hours?: string | null
          osm_id?: string | null
          owner_id?: string | null
          phone?: string | null
          region?: string | null
          source?: string
          updated_at?: string
          validation_status?: string
        }
        Relationships: []
      }
      pharmacy_demo_stock: {
        Row: {
          medicine_id: string
          pharmacy_id: string
          price_fcfa: number
          quantity: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          medicine_id: string
          pharmacy_id: string
          price_fcfa: number
          quantity: number
          updated_at?: string
        }
        Update: {
          medicine_id?: string
          pharmacy_id?: string
          price_fcfa?: number
          quantity?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pharmacy_demo_stock_medicine_id_fkey"
            columns: ["medicine_id"]
            isOneToOne: false
            referencedRelation: "medicines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_demo_stock_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "pharmacies"
            referencedColumns: ["id"]
          },
        ]
      }
      pharmacy_departments: {
        Row: {
          boundary: unknown
          boundary_geojson: string
          code: string
          department: string
          region: string
          source: string
        }
        ComputedFields: never
        Insert: {
          boundary?: never
          boundary_geojson: string
          code: string
          department: string
          region: string
          source?: string
        }
        Update: {
          boundary?: never
          boundary_geojson?: string
          code?: string
          department?: string
          region?: string
          source?: string
        }
        Relationships: []
      }
      pharmacy_directory_candidates: {
        Row: {
          address: string | null
          checked_at: string | null
          city: string | null
          commune: string | null
          department: string | null
          evidence_key: string
          habitual_hours: string | null
          id: string
          lat: number | null
          lng: number | null
          locality: string | null
          name: string
          note: string | null
          pharmacy_id: string | null
          phone: string | null
          region: string | null
          source: string
          source_url: string | null
          validation_status: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          checked_at?: string | null
          city?: string | null
          commune?: string | null
          department?: string | null
          evidence_key: string
          habitual_hours?: string | null
          id?: string
          lat?: number | null
          lng?: number | null
          locality?: string | null
          name: string
          note?: string | null
          pharmacy_id?: string | null
          phone?: string | null
          region?: string | null
          source: string
          source_url?: string | null
          validation_status?: string
        }
        Update: {
          address?: string | null
          checked_at?: string | null
          city?: string | null
          commune?: string | null
          department?: string | null
          evidence_key?: string
          habitual_hours?: string | null
          id?: string
          lat?: number | null
          lng?: number | null
          locality?: string | null
          name?: string
          note?: string | null
          pharmacy_id?: string | null
          phone?: string | null
          region?: string | null
          source?: string
          source_url?: string | null
          validation_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "pharmacy_directory_candidates_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "pharmacies"
            referencedColumns: ["id"]
          },
        ]
      }
      pharmacy_duty_schedules: {
        Row: {
          created_at: string
          end_time: string
          id: string
          is_demo: boolean
          note: string | null
          pharmacy_id: string
          start_time: string
          weekday: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_time: string
          id?: string
          is_demo?: boolean
          note?: string | null
          pharmacy_id: string
          start_time: string
          weekday: number
        }
        Update: {
          created_at?: string
          end_time?: string
          id?: string
          is_demo?: boolean
          note?: string | null
          pharmacy_id?: string
          start_time?: string
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "pharmacy_duty_schedules_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "pharmacies"
            referencedColumns: ["id"]
          },
        ]
      }
      pharmacy_notifications: {
        Row: {
          created_at: string
          id: string
          message: string
          pharmacy_id: string
          read_at: string | null
          swap_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: string
          pharmacy_id: string
          read_at?: string | null
          swap_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          pharmacy_id?: string
          read_at?: string | null
          swap_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pharmacy_notifications_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "pharmacies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_notifications_swap_id_fkey"
            columns: ["swap_id"]
            isOneToOne: false
            referencedRelation: "clinic_shift_swaps"
            referencedColumns: ["id"]
          },
        ]
      }
      pharmacy_requests: {
        Row: {
          address: string | null
          admin_note: string | null
          city: string | null
          contact_email: string | null
          created_at: string
          id: string
          lat: number | null
          lng: number | null
          message: string | null
          name: string | null
          opening_hours: string | null
          pharmacy_id: string | null
          phone: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          admin_note?: string | null
          city?: string | null
          contact_email?: string | null
          created_at?: string
          id?: string
          lat?: number | null
          lng?: number | null
          message?: string | null
          name?: string | null
          opening_hours?: string | null
          pharmacy_id?: string | null
          phone?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id?: string
        }
        Update: {
          address?: string | null
          admin_note?: string | null
          city?: string | null
          contact_email?: string | null
          created_at?: string
          id?: string
          lat?: number | null
          lng?: number | null
          message?: string | null
          name?: string | null
          opening_hours?: string | null
          pharmacy_id?: string | null
          phone?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pharmacy_requests_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "pharmacies"
            referencedColumns: ["id"]
          },
        ]
      }
      pharmacy_stock: {
        Row: {
          medicine_id: string
          pharmacy_id: string
          price_fcfa: number | null
          quantity: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          medicine_id: string
          pharmacy_id: string
          price_fcfa?: number | null
          quantity?: number
          updated_at?: string
        }
        Update: {
          medicine_id?: string
          pharmacy_id?: string
          price_fcfa?: number | null
          quantity?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pharmacy_stock_medicine_id_fkey"
            columns: ["medicine_id"]
            isOneToOne: false
            referencedRelation: "medicines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pharmacy_stock_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "pharmacies"
            referencedColumns: ["id"]
          },
        ]
      }
      support_requests: {
        Row: {
          admin_note: string | null
          category: string
          contact: string | null
          created_at: string
          description: string
          handled_at: string | null
          handled_by: string | null
          id: string
          pharmacy_id: string | null
          proposed: Json | null
          request_type: string
          requester_name: string
          status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          category: string
          contact?: string | null
          created_at?: string
          description: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          pharmacy_id?: string | null
          proposed?: Json | null
          request_type: string
          requester_name: string
          status?: string
          user_id?: string | null
        }
        Update: {
          admin_note?: string | null
          category?: string
          contact?: string | null
          created_at?: string
          description?: string
          handled_at?: string | null
          handled_by?: string | null
          id?: string
          pharmacy_id?: string | null
          proposed?: Json | null
          request_type?: string
          requester_name?: string
          status?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "support_requests_pharmacy_id_fkey"
            columns: ["pharmacy_id"]
            isOneToOne: false
            referencedRelation: "pharmacies"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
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
      admin_create_clinic: {
        Args: { p_name: string; p_pharmacy_ids: string[] }
        Returns: string
      }
      admin_create_clinic_shift: {
        Args: {
          p_clinic_id: string
          p_ends_at: string
          p_member_id: string
          p_starts_at: string
        }
        Returns: string
      }
      admin_delete_duty: { Args: { p_id: string }; Returns: undefined }
      admin_delete_pharmacy: { Args: { p_id: string }; Returns: undefined }
      admin_review_clinic_member: {
        Args: { p_approve: boolean; p_id: string }
        Returns: undefined
      }
      admin_review_clinic_swap: {
        Args: { p_approve: boolean; p_id: string }
        Returns: undefined
      }
      admin_save_directory: {
        Args: { p_data: Json; p_id: string }
        Returns: string
      }
      admin_save_duty: {
        Args: {
          p_duty_hours: string
          p_ends_at: string
          p_id: string
          p_kind: string
          p_pharmacy_id: string
          p_source: string
          p_starts_at: string
          p_status: string
        }
        Returns: string
      }
      admin_save_rotation: {
        Args: {
          p_duty_hours: string
          p_ends_at: string
          p_id: string
          p_pharmacy_id: string
          p_source: string
          p_starts_at: string
          p_status: string
        }
        Returns: undefined
      }
      admin_update_pharmacy: {
        Args: {
          p_id: string
          p_on_duty?: boolean
          p_opening_hours?: string
          p_phone?: string
          p_publication?: string
          p_starts_at?: string
          p_until?: string
          p_update_contact?: boolean
        }
        Returns: undefined
      }
      demo_pharmacies_with_medicine: {
        Args: { p_lat: number; p_lng: number; p_medicine_id: string }
        Returns: {
          address: string
          city: string
          distance_km: number
          duty_publication: string
          id: string
          lat: number
          lng: number
          locality: string
          name: string
          on_duty: boolean
          opening_hours: string
          phone: string
          price_fcfa: number
          quantity: number
          stock_updated_at: string
        }[]
      }
      distance_km: {
        Args: { lat1: number; lat2: number; lng1: number; lng2: number }
        Returns: number
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      my_clinic_ids: { Args: Record<PropertyKey, never>; Returns: string[] }
      nearest_pharmacies: {
        Args: {
          p_lat: number
          p_limit?: number
          p_lng: number
          p_max_km?: number
          p_on_duty?: boolean
          p_search?: string
          p_with_phone?: boolean
        }
        Returns: {
          address: string
          city: string
          distance_km: number
          id: string
          lat: number
          lng: number
          locality: string
          name: string
          on_duty: boolean
          on_duty_until: string
          opening_hours: string
          phone: string
        }[]
      }
      nearest_pharmacies_filtered: {
        Args: {
          p_city?: string
          p_department?: string
          p_lat: number
          p_limit?: number
          p_lng: number
          p_max_km?: number
          p_on_duty?: boolean
          p_region?: string
          p_search?: string
          p_with_phone?: boolean
        }
        Returns: {
          address: string
          city: string
          distance_km: number
          id: string
          lat: number
          lng: number
          locality: string
          name: string
          on_duty: boolean
          on_duty_until: string
          opening_hours: string
          phone: string
        }[]
      }
      pharmacies_with_medicine: {
        Args: {
          p_lat: number
          p_limit?: number
          p_lng: number
          p_medicine_id: string
        }
        Returns: {
          address: string
          city: string
          distance_km: number
          id: string
          lat: number
          lng: number
          locality: string
          name: string
          on_duty: boolean
          phone: string
          price_fcfa: number
          quantity: number
          stock_updated_at: string
        }[]
      }
      pharmacy_duty_at: {
        Args: { p_at?: string; p_id: string }
        Returns: {
          checked_at: string
          duty_hours: string
          ends_at: string
          id: string
          published_hours: string
          source: string
          source_url: string
          starts_at: string
          validation_status: string
        }[]
      }
      pharmacy_geographic_options: {
        Args: Record<PropertyKey, never>
        Returns: {
          city: string
          department: string
          region: string
        }[]
      }
      read_pharmacy_notification: { Args: { p_id: string }; Returns: undefined }
      request_clinic_membership: {
        Args: { p_clinic_id: string; p_name: string }
        Returns: undefined
      }
      request_clinic_swap: {
        Args: { p_offered_id: string; p_requested_id: string }
        Returns: string
      }
      respond_clinic_swap: {
        Args: { p_action: string; p_id: string }
        Returns: undefined
      }
      review_pharmacy_request: {
        Args: { p_approve: boolean; p_note?: string; p_request_id: string }
        Returns: undefined
      }
      search_pharmacy_directory: {
        Args: {
          p_at?: string
          p_city?: string
          p_department?: string
          p_lat: number
          p_limit?: number
          p_lng: number
          p_max_km?: number
          p_offset?: number
          p_on_duty?: boolean
          p_region?: string
          p_search?: string
          p_with_phone?: boolean
        }
        Returns: {
          address: string
          city: string
          distance_km: number
          id: string
          lat: number
          lng: number
          locality: string
          name: string
          on_duty: boolean
          on_duty_until: string
          opening_hours: string
          phone: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const

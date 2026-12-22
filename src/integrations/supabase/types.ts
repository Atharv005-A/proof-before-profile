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
      assessment_invitations: {
        Row: {
          created_at: string
          email: string
          employer_id: string
          expires_at: string
          id: string
          revoked: boolean
          submission_id: string | null
          task_id: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          employer_id: string
          expires_at: string
          id?: string
          revoked?: boolean
          submission_id?: string | null
          task_id: string
          token_hash: string
        }
        Update: {
          created_at?: string
          email?: string
          employer_id?: string
          expires_at?: string
          id?: string
          revoked?: boolean
          submission_id?: string | null
          task_id?: string
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessment_invitations_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "submissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessment_invitations_task_id_fkey"
            columns: ["task_id"]
            isOneToOne: false
            referencedRelation: "assessment_tasks"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_tasks: {
        Row: {
          brief: string
          calibration_code: string
          calibration_score: number | null
          code_language: string
          created_at: string
          employer_id: string
          function_name: string
          id: string
          invitation_required: boolean
          job_description: string
          proctoring: NonNullable<Json>
          published: boolean
          rubric: NonNullable<Json>
          starter_code: string
          tests: NonNullable<Json>
          title: string
          workspace: string
        }
        ComputedFields: never
        Insert: {
          brief?: string
          calibration_code?: string
          calibration_score?: number | null
          code_language?: string
          created_at?: string
          employer_id: string
          function_name?: string
          id?: string
          invitation_required?: boolean
          job_description?: string
          proctoring?: NonNullable<Json>
          published?: boolean
          rubric?: NonNullable<Json>
          starter_code?: string
          tests?: NonNullable<Json>
          title?: string
          workspace?: string
        }
        Update: {
          brief?: string
          calibration_code?: string
          calibration_score?: number | null
          code_language?: string
          created_at?: string
          employer_id?: string
          function_name?: string
          id?: string
          invitation_required?: boolean
          job_description?: string
          proctoring?: NonNullable<Json>
          published?: boolean
          rubric?: NonNullable<Json>
          starter_code?: string
          tests?: NonNullable<Json>
          title?: string
          workspace?: string
        }
        Relationships: []
      }
      candidate_identities: {
        Row: {
          college: string
          college_tier: number
          created_at: string
          email: string | null
          full_name: string
          id: string
          submission_id: string
        }
        ComputedFields: never
        Insert: {
          college: string
          college_tier: number
          created_at?: string
          email?: string | null
          full_name: string
          id?: string
          submission_id: string
        }
        Update: {
          college?: string
          college_tier?: number
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          submission_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "candidate_identities_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: true
            referencedRelation: "submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      employer_api_keys: {
        Row: {
          created_at: string
          employer_id: string
          id: string
          key_hash: string
          key_prefix: string
          name: string
          revoked: boolean
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          employer_id: string
          id?: string
          key_hash: string
          key_prefix: string
          name: string
          revoked?: boolean
        }
        Update: {
          created_at?: string
          employer_id?: string
          id?: string
          key_hash?: string
          key_prefix?: string
          name?: string
          revoked?: boolean
        }
        Relationships: []
      }
      profiles: {
        Row: {
          company: string
          created_at: string
          display_name: string
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company?: string
          created_at?: string
          display_name?: string
          id: string
          updated_at?: string
        }
        Update: {
          company?: string
          created_at?: string
          display_name?: string
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      reveal_logs: {
        Row: {
          employer_id: string
          id: string
          revealed_at: string
          submission_id: string
        }
        ComputedFields: never
        Insert: {
          employer_id: string
          id?: string
          revealed_at?: string
          submission_id: string
        }
        Update: {
          employer_id?: string
          id?: string
          revealed_at?: string
          submission_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reveal_logs_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      submissions: {
        Row: {
          ai_confidence: number | null
          ai_score: number | null
          authenticity_score: number | null
          code: string
          content_hash: string
          created_at: string
          explanation: string
          final_score: number
          follow_up: NonNullable<Json>
          follow_up_answers: NonNullable<Json>
          id: string
          identity_revealed_at: string | null
          integrity: NonNullable<Json>
          integrity_flagged: boolean
          is_synthetic: boolean
          language: string
          proctoring: Json | null
          public_code: string
          review_decision: string
          reviewed_at: string | null
          reviewer_notes: string
          reviewer_score: number | null
          rubric: Json | null
          shortlisted: boolean
          shortlisted_at: string | null
          task_id: string
          test_results: NonNullable<Json>
          tests_passed: number
          tests_total: number
        }
        ComputedFields: never
        Insert: {
          ai_confidence?: number | null
          ai_score?: number | null
          authenticity_score?: number | null
          code: string
          content_hash?: string
          created_at?: string
          explanation?: string
          final_score?: number
          follow_up?: NonNullable<Json>
          follow_up_answers?: NonNullable<Json>
          id?: string
          identity_revealed_at?: string | null
          integrity?: NonNullable<Json>
          integrity_flagged?: boolean
          is_synthetic?: boolean
          language?: string
          proctoring?: Json | null
          public_code: string
          review_decision?: string
          reviewed_at?: string | null
          reviewer_notes?: string
          reviewer_score?: number | null
          rubric?: Json | null
          shortlisted?: boolean
          shortlisted_at?: string | null
          task_id?: string
          test_results?: NonNullable<Json>
          tests_passed?: number
          tests_total?: number
        }
        Update: {
          ai_confidence?: number | null
          ai_score?: number | null
          authenticity_score?: number | null
          code?: string
          content_hash?: string
          created_at?: string
          explanation?: string
          final_score?: number
          follow_up?: NonNullable<Json>
          follow_up_answers?: NonNullable<Json>
          id?: string
          identity_revealed_at?: string | null
          integrity?: NonNullable<Json>
          integrity_flagged?: boolean
          is_synthetic?: boolean
          language?: string
          proctoring?: Json | null
          public_code?: string
          review_decision?: string
          reviewed_at?: string | null
          reviewer_notes?: string
          reviewer_score?: number | null
          rubric?: Json | null
          shortlisted?: boolean
          shortlisted_at?: string | null
          task_id?: string
          test_results?: NonNullable<Json>
          tests_passed?: number
          tests_total?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      complete_invited_assessment: {
        Args: { p_hash: string; p_identity: Json; p_submission: Json }
        Returns: string
      }
      get_proof_record: { Args: { _code: string }; Returns: Json }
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

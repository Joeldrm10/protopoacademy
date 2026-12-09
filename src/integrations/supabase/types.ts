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
      marcacoes: {
        Row: {
          alergias_descricao: string | null
          autorizacao_imagem: boolean | null
          clube_atual: string | null
          confirmado: boolean
          created_at: string
          data: string | null
          data_nascimento: string | null
          desconto_irmaos: boolean | null
          desconto_percentagem: number | null
          desconto_valor: number | null
          edicao: string | null
          email_encarregado: string | null
          emergencia_nome: string | null
          emergencia_parentesco: string | null
          emergencia_telemovel: string | null
          encarregado: string | null
          escalao: string | null
          estado: string
          hora: string | null
          id: string
          idade: string
          informacao_medica: string | null
          kit_elegivel: boolean | null
          medicacao_descricao: string | null
          nome: string
          nome_irmaos: string | null
          observacoes: string | null
          participou_anterior: boolean | null
          posicao: string | null
          preco_base: number | null
          restricao_alimentar: boolean | null
          restricao_alimentar_desc: string | null
          seguro_anual: boolean | null
          seguro_existente_declarado: boolean | null
          seguro_validado: boolean | null
          seguro_valor: number | null
          semanas: string[] | null
          tamanho_calcas: string | null
          tamanho_tshirt: string | null
          telemovel: string
          tem_alergias: boolean | null
          tipo: string
          toma_medicacao: boolean | null
          valor_total: number | null
        }
        ComputedFields: never
        Insert: {
          alergias_descricao?: string | null
          autorizacao_imagem?: boolean | null
          clube_atual?: string | null
          confirmado?: boolean
          created_at?: string
          data?: string | null
          data_nascimento?: string | null
          desconto_irmaos?: boolean | null
          desconto_percentagem?: number | null
          desconto_valor?: number | null
          edicao?: string | null
          email_encarregado?: string | null
          emergencia_nome?: string | null
          emergencia_parentesco?: string | null
          emergencia_telemovel?: string | null
          encarregado?: string | null
          escalao?: string | null
          estado?: string
          hora?: string | null
          id?: string
          idade: string
          informacao_medica?: string | null
          kit_elegivel?: boolean | null
          medicacao_descricao?: string | null
          nome: string
          nome_irmaos?: string | null
          observacoes?: string | null
          participou_anterior?: boolean | null
          posicao?: string | null
          preco_base?: number | null
          restricao_alimentar?: boolean | null
          restricao_alimentar_desc?: string | null
          seguro_anual?: boolean | null
          seguro_existente_declarado?: boolean | null
          seguro_validado?: boolean | null
          seguro_valor?: number | null
          semanas?: string[] | null
          tamanho_calcas?: string | null
          tamanho_tshirt?: string | null
          telemovel: string
          tem_alergias?: boolean | null
          tipo: string
          toma_medicacao?: boolean | null
          valor_total?: number | null
        }
        Update: {
          alergias_descricao?: string | null
          autorizacao_imagem?: boolean | null
          clube_atual?: string | null
          confirmado?: boolean
          created_at?: string
          data?: string | null
          data_nascimento?: string | null
          desconto_irmaos?: boolean | null
          desconto_percentagem?: number | null
          desconto_valor?: number | null
          edicao?: string | null
          email_encarregado?: string | null
          emergencia_nome?: string | null
          emergencia_parentesco?: string | null
          emergencia_telemovel?: string | null
          encarregado?: string | null
          escalao?: string | null
          estado?: string
          hora?: string | null
          id?: string
          idade?: string
          informacao_medica?: string | null
          kit_elegivel?: boolean | null
          medicacao_descricao?: string | null
          nome?: string
          nome_irmaos?: string | null
          observacoes?: string | null
          participou_anterior?: boolean | null
          posicao?: string | null
          preco_base?: number | null
          restricao_alimentar?: boolean | null
          restricao_alimentar_desc?: string | null
          seguro_anual?: boolean | null
          seguro_existente_declarado?: boolean | null
          seguro_validado?: boolean | null
          seguro_valor?: number | null
          semanas?: string[] | null
          tamanho_calcas?: string | null
          tamanho_tshirt?: string | null
          telemovel?: string
          tem_alergias?: boolean | null
          tipo?: string
          toma_medicacao?: boolean | null
          valor_total?: number | null
        }
        Relationships: []
      }
      testemunhos: {
        Row: {
          aprovado: boolean
          avaliacao: number
          created_at: string
          estado: string
          experiencia: string
          id: string
          idade: string | null
          nome: string
        }
        ComputedFields: never
        Insert: {
          aprovado?: boolean
          avaliacao: number
          created_at?: string
          estado?: string
          experiencia: string
          id?: string
          idade?: string | null
          nome: string
        }
        Update: {
          aprovado?: boolean
          avaliacao?: number
          created_at?: string
          estado?: string
          experiencia?: string
          id?: string
          idade?: string | null
          nome?: string
        }
        Relationships: []
      }
      treino_packs: {
        Row: {
          atletas: number
          created_at: string
          descricao: string | null
          id: string
          pedido_id: string
          tipo: string
          treinos_adquiridos: number
          valor_total: number
        }
        ComputedFields: never
        Insert: {
          atletas: number
          created_at?: string
          descricao?: string | null
          id?: string
          pedido_id: string
          tipo: string
          treinos_adquiridos?: number
          valor_total?: number
        }
        Update: {
          atletas?: number
          created_at?: string
          descricao?: string | null
          id?: string
          pedido_id?: string
          tipo?: string
          treinos_adquiridos?: number
          valor_total?: number
        }
        Relationships: [
          {
            foreignKeyName: "treino_packs_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "treino_pedidos"
            referencedColumns: ["id"]
          },
        ]
      }
      treino_pagamentos: {
        Row: {
          created_at: string
          data: string
          id: string
          metodo: string | null
          notas: string | null
          pack_id: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: string
          id?: string
          metodo?: string | null
          notas?: string | null
          pack_id: string
          valor: number
        }
        Update: {
          created_at?: string
          data?: string
          id?: string
          metodo?: string | null
          notas?: string | null
          pack_id?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "treino_pagamentos_pack_id_fkey"
            columns: ["pack_id"]
            isOneToOne: false
            referencedRelation: "treino_packs"
            referencedColumns: ["id"]
          },
        ]
      }
      treino_pedidos: {
        Row: {
          atletas: number | null
          clube: string | null
          created_at: string
          data_nascimento: string
          disponibilidade: NonNullable<Json>
          disponibilidade_notas: string | null
          email: string | null
          encarregado: string | null
          estado: string
          grupo_formado: string | null
          id: string
          nome_atleta: string
          notas_internas: string | null
          objetivos: string[]
          objetivos_texto: string | null
          pack: string | null
          posicoes: string[]
          privacidade: boolean
          telemovel: string
          valor_estimado: number | null
        }
        ComputedFields: never
        Insert: {
          atletas?: number | null
          clube?: string | null
          created_at?: string
          data_nascimento: string
          disponibilidade?: NonNullable<Json>
          disponibilidade_notas?: string | null
          email?: string | null
          encarregado?: string | null
          estado?: string
          grupo_formado?: string | null
          id?: string
          nome_atleta: string
          notas_internas?: string | null
          objetivos?: string[]
          objetivos_texto?: string | null
          pack?: string | null
          posicoes?: string[]
          privacidade: boolean
          telemovel: string
          valor_estimado?: number | null
        }
        Update: {
          atletas?: number | null
          clube?: string | null
          created_at?: string
          data_nascimento?: string
          disponibilidade?: NonNullable<Json>
          disponibilidade_notas?: string | null
          email?: string | null
          encarregado?: string | null
          estado?: string
          grupo_formado?: string | null
          id?: string
          nome_atleta?: string
          notas_internas?: string | null
          objetivos?: string[]
          objetivos_texto?: string | null
          pack?: string | null
          posicoes?: string[]
          privacidade?: boolean
          telemovel?: string
          valor_estimado?: number | null
        }
        Relationships: []
      }
      treino_sessoes: {
        Row: {
          created_at: string
          data: string
          estado: string
          hora_fim: string
          hora_inicio: string
          id: string
          local: string | null
          observacoes: string | null
          pack_id: string | null
          pedido_id: string
          treinador: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data: string
          estado?: string
          hora_fim: string
          hora_inicio: string
          id?: string
          local?: string | null
          observacoes?: string | null
          pack_id?: string | null
          pedido_id: string
          treinador: string
        }
        Update: {
          created_at?: string
          data?: string
          estado?: string
          hora_fim?: string
          hora_inicio?: string
          id?: string
          local?: string | null
          observacoes?: string | null
          pack_id?: string | null
          pedido_id?: string
          treinador?: string
        }
        Relationships: [
          {
            foreignKeyName: "treino_sessoes_pack_id_fkey"
            columns: ["pack_id"]
            isOneToOne: false
            referencedRelation: "treino_packs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "treino_sessoes_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "treino_pedidos"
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
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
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
      treino_preco: {
        Args: { _atletas: number; _pack: string }
        Returns: number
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

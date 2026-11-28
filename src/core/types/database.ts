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
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      administrador_plataforma: {
        Row: {
          created_at: string
          usuario_id: string
        }
        Insert: {
          created_at?: string
          usuario_id: string
        }
        Update: {
          created_at?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "administrador_plataforma_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: true
            referencedRelation: "usuario"
            referencedColumns: ["id"]
          },
        ]
      }
      asignacion_parqueadero: {
        Row: {
          created_at: string
          estado: string
          id: string
          parqueadero_id: string
          rol: string
          usuario_id: string
        }
        Insert: {
          created_at?: string
          estado?: string
          id?: string
          parqueadero_id: string
          rol: string
          usuario_id: string
        }
        Update: {
          created_at?: string
          estado?: string
          id?: string
          parqueadero_id?: string
          rol?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "asignacion_parqueadero_parqueadero_id_fkey"
            columns: ["parqueadero_id"]
            isOneToOne: false
            referencedRelation: "parqueadero"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asignacion_parqueadero_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuario"
            referencedColumns: ["id"]
          },
        ]
      }
      auditoria_plataforma: {
        Row: {
          accion: string
          administrador_usuario_id: string
          created_at: string
          detalle: Json
          id: string
          parqueadero_id: string | null
        }
        Insert: {
          accion: string
          administrador_usuario_id: string
          created_at?: string
          detalle?: Json
          id?: string
          parqueadero_id?: string | null
        }
        Update: {
          accion?: string
          administrador_usuario_id?: string
          created_at?: string
          detalle?: Json
          id?: string
          parqueadero_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "auditoria_plataforma_administrador_usuario_id_fkey"
            columns: ["administrador_usuario_id"]
            isOneToOne: false
            referencedRelation: "usuario"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "auditoria_plataforma_parqueadero_id_fkey"
            columns: ["parqueadero_id"]
            isOneToOne: false
            referencedRelation: "parqueadero"
            referencedColumns: ["id"]
          },
        ]
      }
      calificacion: {
        Row: {
          comentario: string | null
          created_at: string
          estancia_id: string
          id: string
          valoracion: number
        }
        Insert: {
          comentario?: string | null
          created_at?: string
          estancia_id: string
          id?: string
          valoracion: number
        }
        Update: {
          comentario?: string | null
          created_at?: string
          estancia_id?: string
          id?: string
          valoracion?: number
        }
        Relationships: [
          {
            foreignKeyName: "calificacion_estancia_id_fkey"
            columns: ["estancia_id"]
            isOneToOne: true
            referencedRelation: "estancia"
            referencedColumns: ["id"]
          },
        ]
      }
      codigo_verificacion: {
        Row: {
          activado_en: string | null
          estado: string
          estancia_id: string | null
          expira_en: string | null
          generado_en: string
          id: string
          parqueadero_id: string
          proposito: string
          reserva_id: string | null
          usado_en: string | null
          verificador_hash: string
        }
        Insert: {
          activado_en?: string | null
          estado?: string
          estancia_id?: string | null
          expira_en?: string | null
          generado_en?: string
          id?: string
          parqueadero_id: string
          proposito: string
          reserva_id?: string | null
          usado_en?: string | null
          verificador_hash: string
        }
        Update: {
          activado_en?: string | null
          estado?: string
          estancia_id?: string | null
          expira_en?: string | null
          generado_en?: string
          id?: string
          parqueadero_id?: string
          proposito?: string
          reserva_id?: string | null
          usado_en?: string | null
          verificador_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "codigo_estancia_coherente"
            columns: ["estancia_id", "parqueadero_id"]
            isOneToOne: false
            referencedRelation: "estancia"
            referencedColumns: ["id", "parqueadero_id"]
          },
          {
            foreignKeyName: "codigo_reserva_coherente"
            columns: ["reserva_id", "parqueadero_id"]
            isOneToOne: false
            referencedRelation: "reserva"
            referencedColumns: ["id", "parqueadero_id"]
          },
          {
            foreignKeyName: "codigo_verificacion_parqueadero_id_fkey"
            columns: ["parqueadero_id"]
            isOneToOne: false
            referencedRelation: "parqueadero"
            referencedColumns: ["id"]
          },
        ]
      }
      estancia: {
        Row: {
          estado: string
          hora_entrada: string
          hora_salida: string | null
          id: string
          numero_ficha: string | null
          parqueadero_id: string
          registrada_por_usuario_id: string | null
          reserva_id: string | null
          usuario_id: string | null
          valor_parqueo_generado: number | null
          vehiculo_id: string
        }
        Insert: {
          estado?: string
          hora_entrada?: string
          hora_salida?: string | null
          id?: string
          numero_ficha?: string | null
          parqueadero_id: string
          registrada_por_usuario_id?: string | null
          reserva_id?: string | null
          usuario_id?: string | null
          valor_parqueo_generado?: number | null
          vehiculo_id: string
        }
        Update: {
          estado?: string
          hora_entrada?: string
          hora_salida?: string | null
          id?: string
          numero_ficha?: string | null
          parqueadero_id?: string
          registrada_por_usuario_id?: string | null
          reserva_id?: string | null
          usuario_id?: string | null
          valor_parqueo_generado?: number | null
          vehiculo_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "estancia_parqueadero_id_fkey"
            columns: ["parqueadero_id"]
            isOneToOne: false
            referencedRelation: "parqueadero"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "estancia_registrada_por_usuario_id_fkey"
            columns: ["registrada_por_usuario_id"]
            isOneToOne: false
            referencedRelation: "usuario"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "estancia_reserva_coherente"
            columns: ["reserva_id", "parqueadero_id", "vehiculo_id"]
            isOneToOne: false
            referencedRelation: "reserva"
            referencedColumns: ["id", "parqueadero_id", "vehiculo_id"]
          },
          {
            foreignKeyName: "estancia_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuario"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "estancia_vehiculo_id_fkey"
            columns: ["vehiculo_id"]
            isOneToOne: false
            referencedRelation: "vehiculo"
            referencedColumns: ["id"]
          },
        ]
      }
      evento_pago_procesado: {
        Row: {
          evento_id: string
          procesado_en: string
          proveedor: string
        }
        Insert: {
          evento_id: string
          procesado_en?: string
          proveedor: string
        }
        Update: {
          evento_id?: string
          procesado_en?: string
          proveedor?: string
        }
        Relationships: []
      }
      intento_validacion: {
        Row: {
          codigo_id: string | null
          created_at: string
          estancia_id: string | null
          id: string
          parqueadero_id: string
          proposito: string
          reserva_id: string | null
          resultado: string
          validador_usuario_id: string | null
        }
        Insert: {
          codigo_id?: string | null
          created_at?: string
          estancia_id?: string | null
          id?: string
          parqueadero_id: string
          proposito: string
          reserva_id?: string | null
          resultado: string
          validador_usuario_id?: string | null
        }
        Update: {
          codigo_id?: string | null
          created_at?: string
          estancia_id?: string | null
          id?: string
          parqueadero_id?: string
          proposito?: string
          reserva_id?: string | null
          resultado?: string
          validador_usuario_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "intento_codigo_coherente"
            columns: ["codigo_id", "parqueadero_id"]
            isOneToOne: false
            referencedRelation: "codigo_verificacion"
            referencedColumns: ["id", "parqueadero_id"]
          },
          {
            foreignKeyName: "intento_estancia_coherente"
            columns: ["estancia_id", "parqueadero_id"]
            isOneToOne: false
            referencedRelation: "estancia"
            referencedColumns: ["id", "parqueadero_id"]
          },
          {
            foreignKeyName: "intento_reserva_coherente"
            columns: ["reserva_id", "parqueadero_id"]
            isOneToOne: false
            referencedRelation: "reserva"
            referencedColumns: ["id", "parqueadero_id"]
          },
          {
            foreignKeyName: "intento_validacion_parqueadero_id_fkey"
            columns: ["parqueadero_id"]
            isOneToOne: false
            referencedRelation: "parqueadero"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "intento_validacion_validador_usuario_id_fkey"
            columns: ["validador_usuario_id"]
            isOneToOne: false
            referencedRelation: "usuario"
            referencedColumns: ["id"]
          },
        ]
      }
      pago: {
        Row: {
          created_at: string
          estado: string
          estancia_id: string | null
          id: string
          intencion_externa: string | null
          medio_marca: string | null
          medio_ultimos4: string | null
          moneda: string
          monto: number
          motivo_conciliacion: string | null
          parqueadero_id: string
          proveedor: string
          referencia_externa: string
          requiere_conciliacion: boolean
          reserva_id: string | null
        }
        Insert: {
          created_at?: string
          estado?: string
          estancia_id?: string | null
          id?: string
          intencion_externa?: string | null
          medio_marca?: string | null
          medio_ultimos4?: string | null
          moneda?: string
          monto: number
          motivo_conciliacion?: string | null
          parqueadero_id: string
          proveedor: string
          referencia_externa: string
          requiere_conciliacion?: boolean
          reserva_id?: string | null
        }
        Update: {
          created_at?: string
          estado?: string
          estancia_id?: string | null
          id?: string
          intencion_externa?: string | null
          medio_marca?: string | null
          medio_ultimos4?: string | null
          moneda?: string
          monto?: number
          motivo_conciliacion?: string | null
          parqueadero_id?: string
          proveedor?: string
          referencia_externa?: string
          requiere_conciliacion?: boolean
          reserva_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pago_estancia_coherente"
            columns: ["estancia_id", "parqueadero_id"]
            isOneToOne: false
            referencedRelation: "estancia"
            referencedColumns: ["id", "parqueadero_id"]
          },
          {
            foreignKeyName: "pago_parqueadero_id_fkey"
            columns: ["parqueadero_id"]
            isOneToOne: false
            referencedRelation: "parqueadero"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pago_reserva_coherente"
            columns: ["reserva_id", "parqueadero_id"]
            isOneToOne: false
            referencedRelation: "reserva"
            referencedColumns: ["id", "parqueadero_id"]
          },
        ]
      }
      parqueadero: {
        Row: {
          created_at: string
          direccion: string
          id: string
          latitud: number
          longitud: number
          nombre: string
        }
        Insert: {
          created_at?: string
          direccion: string
          id?: string
          latitud: number
          longitud: number
          nombre: string
        }
        Update: {
          created_at?: string
          direccion?: string
          id?: string
          latitud?: number
          longitud?: number
          nombre?: string
        }
        Relationships: []
      }
      parqueadero_tipo_vehiculo: {
        Row: {
          activo: boolean
          capacidad: number
          created_at: string
          cupos_reservables: number
          id: string
          parqueadero_id: string
          tarifa_hora: number | null
          tipo_vehiculo_id: string
        }
        Insert: {
          activo?: boolean
          capacidad: number
          created_at?: string
          cupos_reservables?: number
          id?: string
          parqueadero_id: string
          tarifa_hora?: number | null
          tipo_vehiculo_id: string
        }
        Update: {
          activo?: boolean
          capacidad?: number
          created_at?: string
          cupos_reservables?: number
          id?: string
          parqueadero_id?: string
          tarifa_hora?: number | null
          tipo_vehiculo_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "parqueadero_tipo_vehiculo_parqueadero_id_fkey"
            columns: ["parqueadero_id"]
            isOneToOne: false
            referencedRelation: "parqueadero"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "parqueadero_tipo_vehiculo_tipo_vehiculo_id_fkey"
            columns: ["tipo_vehiculo_id"]
            isOneToOne: false
            referencedRelation: "tipo_vehiculo"
            referencedColumns: ["id"]
          },
        ]
      }
      reserva: {
        Row: {
          cancelada_en: string | null
          cancelada_por_usuario_id: string | null
          created_at: string
          duracion_estimada_min: number
          estado: string
          id: string
          parqueadero_id: string
          sesion_anonima_uid: string | null
          usuario_id: string | null
          vehiculo_id: string
          vence_en: string
        }
        Insert: {
          cancelada_en?: string | null
          cancelada_por_usuario_id?: string | null
          created_at?: string
          duracion_estimada_min: number
          estado?: string
          id?: string
          parqueadero_id: string
          sesion_anonima_uid?: string | null
          usuario_id?: string | null
          vehiculo_id: string
          vence_en: string
        }
        Update: {
          cancelada_en?: string | null
          cancelada_por_usuario_id?: string | null
          created_at?: string
          duracion_estimada_min?: number
          estado?: string
          id?: string
          parqueadero_id?: string
          sesion_anonima_uid?: string | null
          usuario_id?: string | null
          vehiculo_id?: string
          vence_en?: string
        }
        Relationships: [
          {
            foreignKeyName: "reserva_cancelada_por_usuario_id_fkey"
            columns: ["cancelada_por_usuario_id"]
            isOneToOne: false
            referencedRelation: "usuario"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reserva_parqueadero_id_fkey"
            columns: ["parqueadero_id"]
            isOneToOne: false
            referencedRelation: "parqueadero"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reserva_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuario"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reserva_vehiculo_id_fkey"
            columns: ["vehiculo_id"]
            isOneToOne: false
            referencedRelation: "vehiculo"
            referencedColumns: ["id"]
          },
        ]
      }
      servicio: {
        Row: {
          activo: boolean
          created_at: string
          duracion_estimada_min: number | null
          id: string
          nombre: string
          parqueadero_id: string
          precio: number
        }
        Insert: {
          activo?: boolean
          created_at?: string
          duracion_estimada_min?: number | null
          id?: string
          nombre: string
          parqueadero_id: string
          precio: number
        }
        Update: {
          activo?: boolean
          created_at?: string
          duracion_estimada_min?: number | null
          id?: string
          nombre?: string
          parqueadero_id?: string
          precio?: number
        }
        Relationships: [
          {
            foreignKeyName: "servicio_parqueadero_id_fkey"
            columns: ["parqueadero_id"]
            isOneToOne: false
            referencedRelation: "parqueadero"
            referencedColumns: ["id"]
          },
        ]
      }
      servicio_solicitado: {
        Row: {
          created_at: string
          estado: string
          estancia_id: string | null
          id: string
          parqueadero_id: string
          precio_pactado: number
          reserva_id: string | null
          servicio_id: string
        }
        Insert: {
          created_at?: string
          estado?: string
          estancia_id?: string | null
          id?: string
          parqueadero_id: string
          precio_pactado: number
          reserva_id?: string | null
          servicio_id: string
        }
        Update: {
          created_at?: string
          estado?: string
          estancia_id?: string | null
          id?: string
          parqueadero_id?: string
          precio_pactado?: number
          reserva_id?: string | null
          servicio_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "servicio_solicitado_estancia_coherente"
            columns: ["estancia_id", "parqueadero_id"]
            isOneToOne: false
            referencedRelation: "estancia"
            referencedColumns: ["id", "parqueadero_id"]
          },
          {
            foreignKeyName: "servicio_solicitado_parqueadero_id_fkey"
            columns: ["parqueadero_id"]
            isOneToOne: false
            referencedRelation: "parqueadero"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "servicio_solicitado_reserva_coherente"
            columns: ["reserva_id", "parqueadero_id"]
            isOneToOne: false
            referencedRelation: "reserva"
            referencedColumns: ["id", "parqueadero_id"]
          },
          {
            foreignKeyName: "servicio_solicitado_servicio_coherente"
            columns: ["servicio_id", "parqueadero_id"]
            isOneToOne: false
            referencedRelation: "servicio"
            referencedColumns: ["id", "parqueadero_id"]
          },
        ]
      }
      tipo_vehiculo: {
        Row: {
          activo: boolean
          codigo: string
          created_at: string
          id: string
          nombre: string
          requiere_placa: boolean
        }
        Insert: {
          activo?: boolean
          codigo: string
          created_at?: string
          id?: string
          nombre: string
          requiere_placa: boolean
        }
        Update: {
          activo?: boolean
          codigo?: string
          created_at?: string
          id?: string
          nombre?: string
          requiere_placa?: boolean
        }
        Relationships: []
      }
      usuario: {
        Row: {
          correo: string | null
          created_at: string
          eliminado_en: string | null
          firebase_uid: string | null
          foto_url: string | null
          id: string
          nombre_completo: string | null
        }
        Insert: {
          correo?: string | null
          created_at?: string
          eliminado_en?: string | null
          firebase_uid?: string | null
          foto_url?: string | null
          id?: string
          nombre_completo?: string | null
        }
        Update: {
          correo?: string | null
          created_at?: string
          eliminado_en?: string | null
          firebase_uid?: string | null
          foto_url?: string | null
          id?: string
          nombre_completo?: string | null
        }
        Relationships: []
      }
      usuario_vehiculo: {
        Row: {
          activo: boolean
          created_at: string
          usuario_id: string
          vehiculo_id: string
        }
        Insert: {
          activo?: boolean
          created_at?: string
          usuario_id: string
          vehiculo_id: string
        }
        Update: {
          activo?: boolean
          created_at?: string
          usuario_id?: string
          vehiculo_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "usuario_vehiculo_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuario"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "usuario_vehiculo_vehiculo_id_fkey"
            columns: ["vehiculo_id"]
            isOneToOne: false
            referencedRelation: "vehiculo"
            referencedColumns: ["id"]
          },
        ]
      }
      vehiculo: {
        Row: {
          created_at: string
          id: string
          placa: string | null
          tipo_vehiculo_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          placa?: string | null
          tipo_vehiculo_id: string
        }
        Update: {
          created_at?: string
          id?: string
          placa?: string | null
          tipo_vehiculo_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vehiculo_tipo_vehiculo_id_fkey"
            columns: ["tipo_vehiculo_id"]
            isOneToOne: false
            referencedRelation: "tipo_vehiculo"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      cambiar_estado_servicio: {
        Args: { p_estado: string; p_servicio_solicitado_id: string }
        Returns: undefined
      }
      actualizar_asignacion_personal: {
        Args: { p_asignacion_id: string; p_estado: string; p_rol: string }
        Returns: undefined
      }
      actualizar_parqueadero: {
        Args: {
          p_direccion: string
          p_latitud: number
          p_longitud: number
          p_nombre: string
          p_parqueadero_id: string
        }
        Returns: undefined
      }
      asegurar_perfil: { Args: { p_nombre_completo?: string }; Returns: string }
      calcular_monto_reserva: { Args: { p_reserva_id: string }; Returns: Json }
      calificar_estancia: {
        Args: {
          p_comentario?: string
          p_estancia_id: string
          p_valoracion: number
        }
        Returns: string
      }
      cambiar_asignacion: {
        Args: { p_asignacion_id: string; p_estado?: string; p_rol?: string }
        Returns: undefined
      }
      cambiar_estado_servicio: {
        Args: { p_estado: string; p_servicio_solicitado_id: string }
        Returns: undefined
      }
      cancelar_reserva: {
        Args: { p_reserva_id: string }
        Returns: {
          cancelada_en: string
          estado: string
          id: string
        }[]
      }
      configurar_tipo_parqueadero: {
        Args: {
          p_activo: boolean
          p_capacidad: number
          p_cupos_reservables: number
          p_parqueadero_id: string
          p_tarifa_hora?: number
          p_tipo_codigo: string
        }
        Returns: undefined
      }
      crear_asignacion_personal: {
        Args: {
          p_correo: string
          p_nombre_completo: string
          p_parqueadero_id: string
          p_rol: string
        }
        Returns: string
      }
      crear_miembro_equipo: {
        Args: {
          p_correo: string
          p_firebase_uid: string
          p_nombre_completo: string
          p_parqueadero_id: string
          p_rol: string
        }
        Returns: string
      }
      crear_parqueadero: {
        Args: {
          p_direccion: string
          p_latitud: number
          p_longitud: number
          p_nombre: string
          p_tipos?: Json
        }
        Returns: string
      }
      crear_propietario_con_parqueadero: {
        Args: {
          p_administrador_usuario_id: string
          p_correo: string
          p_firebase_uid: string
          p_nombre_completo: string
          p_nombre_parqueadero: string
        }
        Returns: string
      }
      crear_reserva: {
        Args: {
          p_duracion_estimada_min: number
          p_minutos_para_llegar?: number
          p_parqueadero_id: string
          p_vehiculo_id: string
        }
        Returns: Json
      }
      crear_reserva_invitada: {
        Args: {
          p_duracion_estimada_min: number
          p_minutos_para_llegar?: number
          p_parqueadero_id: string
          p_placa: string
          p_tipo_codigo: string
        }
        Returns: Json
      }
      cupos_disponibles: {
        Args: { p_parqueadero_id: string }
        Returns: {
          capacidad: number
          libres: number
          ocupados: number
          reservables_disponibles: number
          reservados: number
          tipo_codigo: string
          tipo_nombre: string
          tipo_vehiculo_id: string
        }[]
      }
      eliminar_cuenta: { Args: never; Returns: string }
      es_administrador_plataforma: { Args: never; Returns: boolean }
      es_cuenta_con_registro: { Args: never; Returns: boolean }
      es_propietario_de: {
        Args: { p_parqueadero_id: string }
        Returns: boolean
      }
      es_sesion_de_estancia: {
        Args: { p_estancia_id: string }
        Returns: boolean
      }
      es_sesion_de_reserva: { Args: { p_reserva_id: string }; Returns: boolean }
      escanear_qr_ingreso: { Args: { p_qr: string }; Returns: Json }
      guardar_servicio: {
        Args: {
          p_activo?: boolean
          p_duracion_estimada_min?: number
          p_nombre: string
          p_parqueadero_id: string
          p_precio: number
          p_servicio_id?: string
        }
        Returns: string
      }
      ingresar_con_codigo_manual: {
        Args: { p_codigo: string; p_parqueadero_id: string }
        Returns: Json
      }
      invitar_personal: {
        Args: {
          p_correo: string
          p_nombre_completo: string
          p_parqueadero_id: string
          p_rol: string
        }
        Returns: string
      }
      obtener_codigo_manual_reserva: {
        Args: { p_reserva_id: string }
        Returns: string
      }
      obtener_codigo_retiro: {
        Args: { p_estancia_id: string }
        Returns: string
      }
      obtener_qr_reserva: { Args: { p_reserva_id: string }; Returns: string }
      parqueaderos_del_personal: { Args: never; Returns: string[] }
      parqueaderos_mapa: {
        Args: never
        Returns: {
          calificacion_promedio: number
          calificaciones_total: number
          direccion: string
          id: string
          latitud: number
          longitud: number
          nombre: string
          servicios: Json
          tarifa_desde: number
          tipos: Json
        }[]
      }
      personal_del_parqueadero: {
        Args: { p_parqueadero_id: string }
        Returns: {
          asignacion_id: string
          correo: string
          estado: string
          nombre_completo: string
          pendiente_activacion: boolean
          rol: string
          usuario_id: string
        }[]
      }
      quitar_vehiculo: { Args: { p_vehiculo_id: string }; Returns: undefined }
      registrar_calificacion: {
        Args: {
          p_comentario?: string
          p_estancia_id: string
          p_valoracion: number
        }
        Returns: undefined
      }
      registrar_ingreso_sin_reserva: {
        Args: {
          p_numero_ficha?: string
          p_parqueadero_id: string
          p_placa?: string
          p_tipo_codigo: string
        }
        Returns: Json
      }
      registrar_resultado_pago: {
        Args: {
          p_estado: string
          p_evento_id: string
          p_intencion: string
          p_marca?: string
          p_moneda: string
          p_monto: number
          p_proveedor: string
          p_referencia: string
          p_reserva_id: string
          p_ultimos4?: string
        }
        Returns: Json
      }
      registrar_vehiculo: {
        Args: { p_placa?: string; p_tipo_codigo: string }
        Returns: Json
      }
      reserva_tolerancia_vencimiento: { Args: never; Returns: string }
      reservas_vencer: { Args: never; Returns: number }
      solicitar_servicio: {
        Args: {
          p_estancia_id?: string
          p_reserva_id?: string
          p_servicio_id: string
        }
        Returns: string
      }
      usuario_actual_id: { Args: never; Returns: string }
      validar_codigo_retiro: {
        Args: { p_codigo: string; p_estancia_id: string }
        Returns: Json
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const

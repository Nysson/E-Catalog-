// AVTOMATIK GENERATSIYA QILINGAN FAYL — QOʻLDA TAHRIRLANMAYDI.
// Yangilash: node scripts/gen-db-types.mjs (yoki pnpm db:types)

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      brands: {
        Row: {
          id: string;
          slug: string;
          name: string;
          logo_url: string | null;
          country: string;
          description: Json;
          sort_order: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          logo_url?: string | null;
          country: string;
          description?: Json;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          name?: string;
          logo_url?: string | null;
          country?: string;
          description?: Json;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      collections: {
        Row: {
          id: string;
          slug: string;
          name: Json;
          description: Json;
          brand_id: string | null;
          country: string | null;
          style: string[];
          cover_image: string | null;
          is_featured: boolean;
          is_active: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: Json;
          description?: Json;
          brand_id?: string | null;
          country?: string | null;
          style?: string[];
          cover_image?: string | null;
          is_featured?: boolean;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          name?: Json;
          description?: Json;
          brand_id?: string | null;
          country?: string | null;
          style?: string[];
          cover_image?: string | null;
          is_featured?: boolean;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'collections_brand_id_fkey';
            columns: ['brand_id'];
            isOneToOne: false;
            referencedRelation: 'brands';
            referencedColumns: ['id'];
          },
        ];
      };
      import_logs: {
        Row: {
          id: string;
          file_name: string;
          kind: string;
          imported_by: string | null;
          rows_total: number;
          rows_ok: number;
          rows_failed: number;
          errors: Json;
          snapshot: Json;
          rolled_back: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          file_name: string;
          kind?: string;
          imported_by?: string | null;
          rows_total?: number;
          rows_ok?: number;
          rows_failed?: number;
          errors?: Json;
          snapshot?: Json;
          rolled_back?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          file_name?: string;
          kind?: string;
          imported_by?: string | null;
          rows_total?: number;
          rows_ok?: number;
          rows_failed?: number;
          errors?: Json;
          snapshot?: Json;
          rolled_back?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'import_logs_imported_by_fkey';
            columns: ['imported_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      leads: {
        Row: {
          id: string;
          name: string;
          phone: string;
          message: string | null;
          product_id: string | null;
          store_id: string | null;
          source: Database['public']['Enums']['lead_source'];
          locale: string;
          utm: Json;
          ip_hash: string | null;
          telegram_id: number | null;
          status: Database['public']['Enums']['lead_status'];
          admin_note: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          phone: string;
          message?: string | null;
          product_id?: string | null;
          store_id?: string | null;
          source?: Database['public']['Enums']['lead_source'];
          locale?: string;
          utm?: Json;
          ip_hash?: string | null;
          telegram_id?: number | null;
          status?: Database['public']['Enums']['lead_status'];
          admin_note?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          phone?: string;
          message?: string | null;
          product_id?: string | null;
          store_id?: string | null;
          source?: Database['public']['Enums']['lead_source'];
          locale?: string;
          utm?: Json;
          ip_hash?: string | null;
          telegram_id?: number | null;
          status?: Database['public']['Enums']['lead_status'];
          admin_note?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'leads_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'leads_store_id_fkey';
            columns: ['store_id'];
            isOneToOne: false;
            referencedRelation: 'stores';
            referencedColumns: ['id'];
          },
        ];
      };
      product_images: {
        Row: {
          id: string;
          product_id: string;
          url: string;
          alt: Json;
          type: Database['public']['Enums']['image_type'];
          width: number | null;
          height: number | null;
          blur_data: string | null;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          url: string;
          alt?: Json;
          type?: Database['public']['Enums']['image_type'];
          width?: number | null;
          height?: number | null;
          blur_data?: string | null;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          url?: string;
          alt?: Json;
          type?: Database['public']['Enums']['image_type'];
          width?: number | null;
          height?: number | null;
          blur_data?: string | null;
          sort_order?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'product_images_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
        ];
      };
      products: {
        Row: {
          id: string;
          sku: string;
          slug: string;
          collection_id: string | null;
          brand_id: string | null;
          name: Json;
          description: Json;
          category: Database['public']['Enums']['product_category'];
          room_types: string[];
          width_cm: number;
          height_cm: number;
          thickness_mm: number | null;
          surface: Database['public']['Enums']['surface_type'];
          color_group: string[];
          color_hex: string | null;
          pattern: string | null;
          pei_class: number | null;
          frost_resistant: boolean;
          rectified: boolean;
          antislip_class: string | null;
          pcs_per_box: number | null;
          sqm_per_box: number | null;
          weight_per_box_kg: number | null;
          price_per_sqm: number | null;
          price_per_box: number | null;
          old_price_per_sqm: number | null;
          price_visible: boolean;
          is_active: boolean;
          is_new: boolean;
          is_sale: boolean;
          search_text: string;
          search_vector: unknown | null;
          view_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          sku: string;
          slug: string;
          collection_id?: string | null;
          brand_id?: string | null;
          name: Json;
          description?: Json;
          category: Database['public']['Enums']['product_category'];
          room_types?: string[];
          width_cm: number;
          height_cm: number;
          thickness_mm?: number | null;
          surface: Database['public']['Enums']['surface_type'];
          color_group?: string[];
          color_hex?: string | null;
          pattern?: string | null;
          pei_class?: number | null;
          frost_resistant?: boolean;
          rectified?: boolean;
          antislip_class?: string | null;
          pcs_per_box?: number | null;
          sqm_per_box?: number | null;
          weight_per_box_kg?: number | null;
          price_per_sqm?: number | null;
          price_per_box?: number | null;
          old_price_per_sqm?: number | null;
          price_visible?: boolean;
          is_active?: boolean;
          is_new?: boolean;
          is_sale?: boolean;
          search_text?: string;
          view_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          sku?: string;
          slug?: string;
          collection_id?: string | null;
          brand_id?: string | null;
          name?: Json;
          description?: Json;
          category?: Database['public']['Enums']['product_category'];
          room_types?: string[];
          width_cm?: number;
          height_cm?: number;
          thickness_mm?: number | null;
          surface?: Database['public']['Enums']['surface_type'];
          color_group?: string[];
          color_hex?: string | null;
          pattern?: string | null;
          pei_class?: number | null;
          frost_resistant?: boolean;
          rectified?: boolean;
          antislip_class?: string | null;
          pcs_per_box?: number | null;
          sqm_per_box?: number | null;
          weight_per_box_kg?: number | null;
          price_per_sqm?: number | null;
          price_per_box?: number | null;
          old_price_per_sqm?: number | null;
          price_visible?: boolean;
          is_active?: boolean;
          is_new?: boolean;
          is_sale?: boolean;
          search_text?: string;
          view_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'products_brand_id_fkey';
            columns: ['brand_id'];
            isOneToOne: false;
            referencedRelation: 'brands';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'products_collection_id_fkey';
            columns: ['collection_id'];
            isOneToOne: false;
            referencedRelation: 'collections';
            referencedColumns: ['id'];
          },
        ];
      };
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          role: Database['public']['Enums']['user_role'];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          role?: Database['public']['Enums']['user_role'];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          role?: Database['public']['Enums']['user_role'];
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'profiles_id_fkey';
            columns: ['id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      stock: {
        Row: {
          id: string;
          product_id: string;
          store_id: string;
          qty_sqm: number;
          low_threshold: number;
          is_order_only: boolean;
          status: Database['public']['Enums']['stock_status'] | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          store_id: string;
          qty_sqm?: number;
          low_threshold?: number;
          is_order_only?: boolean;
          updated_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          store_id?: string;
          qty_sqm?: number;
          low_threshold?: number;
          is_order_only?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'stock_product_id_fkey';
            columns: ['product_id'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'stock_store_id_fkey';
            columns: ['store_id'];
            isOneToOne: false;
            referencedRelation: 'stores';
            referencedColumns: ['id'];
          },
        ];
      };
      stores: {
        Row: {
          id: string;
          slug: string;
          name: Json;
          address: Json;
          phone: string[];
          lat: number | null;
          lng: number | null;
          work_hours: Json;
          telegram_url: string | null;
          instagram_url: string | null;
          yandex_map_url: string | null;
          cover_image: string | null;
          is_active: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: Json;
          address?: Json;
          phone?: string[];
          lat?: number | null;
          lng?: number | null;
          work_hours?: Json;
          telegram_url?: string | null;
          instagram_url?: string | null;
          yandex_map_url?: string | null;
          cover_image?: string | null;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          name?: Json;
          address?: Json;
          phone?: string[];
          lat?: number | null;
          lng?: number | null;
          work_hours?: Json;
          telegram_url?: string | null;
          instagram_url?: string | null;
          yandex_map_url?: string | null;
          cover_image?: string | null;
          is_active?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      product_images_public: {
        Row: {
          id: string | null;
          product_id: string | null;
          url: string | null;
          alt: Json | null;
          type: Database['public']['Enums']['image_type'] | null;
          width: number | null;
          height: number | null;
          blur_data: string | null;
          sort_order: number | null;
        };
        Relationships: [];
      };
      product_stock_summary: {
        Row: {
          product_id: string | null;
          total_qty_sqm: number | null;
          status: Database['public']['Enums']['stock_status'] | null;
        };
        Relationships: [];
      };
      products_public: {
        Row: {
          id: string | null;
          sku: string | null;
          slug: string | null;
          collection_id: string | null;
          brand_id: string | null;
          name: Json | null;
          description: Json | null;
          category: Database['public']['Enums']['product_category'] | null;
          room_types: string[] | null;
          width_cm: number | null;
          height_cm: number | null;
          thickness_mm: number | null;
          surface: Database['public']['Enums']['surface_type'] | null;
          color_group: string[] | null;
          color_hex: string | null;
          pattern: string | null;
          pei_class: number | null;
          frost_resistant: boolean | null;
          rectified: boolean | null;
          antislip_class: string | null;
          pcs_per_box: number | null;
          sqm_per_box: number | null;
          weight_per_box_kg: number | null;
          price_per_sqm: number | null;
          price_per_box: number | null;
          old_price_per_sqm: number | null;
          price_visible: boolean | null;
          is_new: boolean | null;
          is_sale: boolean | null;
          view_count: number | null;
          created_at: string | null;
          brand_slug: string | null;
          brand_name: string | null;
          brand_country: string | null;
          collection_slug: string | null;
          collection_name: Json | null;
        };
        Relationships: [];
      };
      stock_public: {
        Row: {
          product_id: string | null;
          store_id: string | null;
          store_slug: string | null;
          store_name: Json | null;
          qty_sqm: number | null;
          status: Database['public']['Enums']['stock_status'] | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      all_brand_slugs: {
        Args: Record<PropertyKey, never>;
        Returns: unknown;
      };
      all_collection_slugs: {
        Args: Record<PropertyKey, never>;
        Returns: unknown;
      };
      all_product_slugs: {
        Args: Record<PropertyKey, never>;
        Returns: unknown;
      };
      brand_detail: {
        Args: {
          p_slug: string;
        };
        Returns: Json;
      };
      brands_list: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      build_product_search_text: {
        Args: {
          p_name: Json;
          p_sku: string;
          p_category: string;
          p_surface: string;
          p_room_types: string[];
          p_color_group: string[];
          p_pattern: string;
          p_width_cm: number;
          p_height_cm: number;
          p_brand: string;
          p_collection: Json;
        };
        Returns: string;
      };
      catalog_search: {
        Args: {
          p_query?: string;
          p_rooms?: string[];
          p_categories?: string[];
          p_sizes?: string[];
          p_colors?: string[];
          p_surfaces?: string[];
          p_patterns?: string[];
          p_brands?: string[];
          p_countries?: string[];
          p_collections?: string[];
          p_price_min?: number;
          p_price_max?: number;
          p_frost?: boolean;
          p_rectified?: boolean;
          p_antislip?: boolean;
          p_pei_min?: number;
          p_in_stock?: boolean;
          p_sort?: string;
          p_limit?: number;
          p_offset?: number;
        };
        Returns: Json;
      };
      category_terms: {
        Args: {
          code: string;
        };
        Returns: string;
      };
      collection_detail: {
        Args: {
          p_slug: string;
        };
        Returns: Json;
      };
      collections_list: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      color_terms: {
        Args: {
          code: string;
        };
        Returns: string;
      };
      import_products: {
        Args: {
          p_rows: Json;
          p_file_name: string;
          p_errors?: Json;
        };
        Returns: Json;
      };
      import_stock: {
        Args: {
          p_rows: Json;
          p_file_name: string;
          p_errors?: Json;
        };
        Returns: Json;
      };
      increment_product_view: {
        Args: {
          p_slug: string;
        };
        Returns: undefined;
      };
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      is_staff: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      jsonb_all_text: {
        Args: {
          value: Json;
        };
        Returns: string;
      };
      pattern_terms: {
        Args: {
          code: string;
        };
        Returns: string;
      };
      product_card_json: {
        Args: {
          p_id: string;
        };
        Returns: Json;
      };
      product_detail: {
        Args: {
          p_slug: string;
        };
        Returns: Json;
      };
      product_id_by_slug: {
        Args: {
          p_slug: string;
        };
        Returns: string;
      };
      rollback_import: {
        Args: {
          p_log_id: string;
        };
        Returns: Json;
      };
      room_terms: {
        Args: {
          code: string;
        };
        Returns: string;
      };
      search_all: {
        Args: {
          p_query: string;
          p_limit?: number;
        };
        Returns: Json;
      };
      size_label: {
        Args: {
          p_width: number;
          p_height: number;
        };
        Returns: string;
      };
      submit_lead: {
        Args: {
          p_name: string;
          p_phone: string;
          p_message?: string;
          p_product_id?: string;
          p_store_id?: string;
          p_source?: Database['public']['Enums']['lead_source'];
          p_locale?: string;
          p_utm?: Json;
          p_ip_hash?: string;
          p_telegram_id?: number;
        };
        Returns: Json;
      };
      surface_terms: {
        Args: {
          code: string;
        };
        Returns: string;
      };
      translit: {
        Args: {
          input: string;
        };
        Returns: string;
      };
    };
    Enums: {
      image_type: 'studiya' | 'interyer' | 'tekstura' | 'video';
      lead_source: 'web' | 'telegram' | 'calculator';
      lead_status: 'yangi' | 'aloqada' | 'yopilgan';
      product_category: 'pol' | 'devor' | 'pol_devor' | 'dekor' | 'bordyur' | 'stupeni' | 'kerakli_mahsulot';
      stock_status: 'bor' | 'kam' | 'yoq' | 'buyurtmaga';
      surface_type: 'mat' | 'glyans' | 'satin' | 'strukturali' | 'lappato' | 'antislip';
      user_role: 'admin' | 'manager' | 'viewer';
    };
  };
};

export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row'];
export type TablesInsert<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert'];
export type TablesUpdate<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Update'];
export type Views<T extends keyof Database['public']['Views']> =
  Database['public']['Views'][T]['Row'];
export type Enums<T extends keyof Database['public']['Enums']> =
  Database['public']['Enums'][T];

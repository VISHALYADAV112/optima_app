export type AppRole = 'customer' | 'salesperson';

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          role: AppRole;
          full_name: string;
          company_name: string | null;
          customer_code: string | null;
          phone: string | null;
          territory: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          role?: AppRole;
          full_name?: string;
          company_name?: string | null;
          customer_code?: string | null;
          phone?: string | null;
          territory?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          order_number: string;
          customer_id: string;
          assigned_salesperson_id: string | null;
          status: string;
          ordered_at: string;
          expected_delivery_date: string | null;
          total_amount: number;
          currency: string;
          shipping_from: string | null;
          shipping_to: string | null;
          vehicle_number: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['orders']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['orders']['Insert']>;
        Relationships: [];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string | null;
          product_name: string;
          quantity: number;
          unit: string;
        };
        Insert: Omit<Database['public']['Tables']['order_items']['Row'], 'id'> & { id?: string };
        Update: Partial<Database['public']['Tables']['order_items']['Insert']>;
        Relationships: [];
      };
      documents: {
        Row: {
          id: string;
          customer_id: string;
          title: string;
          kind: string;
          meta: string | null;
          storage_path: string;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['documents']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['documents']['Insert']>;
        Relationships: [];
      };
      enquiries: {
        Row: {
          id: string;
          customer_id: string | null;
          assigned_salesperson_id: string | null;
          intent: string;
          product_id: string | null;
          bird_types: string[];
          flock_size: string | null;
          region: string | null;
          contact_name: string;
          phone: string;
          email: string | null;
          message: string | null;
          callback_requested: boolean;
          status: string;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['enquiries']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['enquiries']['Insert']>;
        Relationships: [];
      };
      sales_activities: {
        Row: {
          id: string;
          salesperson_id: string;
          customer_id: string | null;
          kind: string;
          title: string;
          due_at: string;
          completed_at: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['sales_activities']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['sales_activities']['Insert']>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      app_role: AppRole;
    };
    CompositeTypes: Record<string, never>;
  };
};

export type Profile = Database['public']['Tables']['profiles']['Row'];

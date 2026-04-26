/**
 * Hand-written types for the Supabase schema.
 *
 * Once a Supabase project is provisioned, regenerate these via:
 *   supabase gen types typescript --project-id <id> > lib/supabase/types.ts
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ListingStatus = "draft" | "published" | "unpublished";
export type BookingStatus = "requested" | "approved" | "rejected" | "cancelled";
export type AreaUnit = "dunum" | "m2";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          phone: string;
          created_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          phone: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          phone?: string;
          created_at?: string;
        };
      };
      listings: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          description: string | null;
          rules: string | null;
          daily_price_jod: number;
          area_value: number | null;
          area_unit: AreaUnit | null;
          max_persons: number | null;
          amenities: string[];
          city: string | null;
          /** PostGIS geography(point, 4326) — treated as opaque string */
          pin: unknown;
          /** PostGIS geography(polygon, 4326) — treated as opaque string */
          boundary: unknown | null;
          status: ListingStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          name: string;
          description?: string | null;
          rules?: string | null;
          daily_price_jod: number;
          area_value?: number | null;
          area_unit?: AreaUnit | null;
          max_persons?: number | null;
          amenities?: string[];
          city?: string | null;
          pin: unknown;
          boundary?: unknown | null;
          status?: ListingStatus;
        };
        Update: Partial<Database["public"]["Tables"]["listings"]["Insert"]>;
      };
      listing_photos: {
        Row: {
          id: string;
          listing_id: string;
          storage_path: string;
          position: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          listing_id: string;
          storage_path: string;
          position?: number;
        };
        Update: Partial<
          Database["public"]["Tables"]["listing_photos"]["Insert"]
        >;
      };
      bookings: {
        Row: {
          id: string;
          listing_id: string;
          renter_name: string;
          renter_phone: string;
          start_date: string;
          end_date: string;
          note: string | null;
          status: BookingStatus;
          status_token: string;
          created_at: string;
          decided_at: string | null;
          /** Generated daterange column; not selectable directly via SDK. */
          date_span?: string;
        };
        Insert: {
          id?: string;
          listing_id: string;
          renter_name: string;
          renter_phone: string;
          start_date: string;
          end_date: string;
          note?: string | null;
          status?: BookingStatus;
        };
        Update: {
          status?: BookingStatus;
          decided_at?: string | null;
        };
      };
      otp_codes: {
        Row: {
          id: string;
          phone: string;
          code_hash: string;
          expires_at: string;
          consumed: boolean;
          created_at: string;
        };
        Insert: {
          phone: string;
          code_hash: string;
          expires_at: string;
          consumed?: boolean;
        };
        Update: {
          consumed?: boolean;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}

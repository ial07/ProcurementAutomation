// Supabase Database Types
// This file should be generated using: npx supabase gen types typescript
// For now, we provide a placeholder structure

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          password_hash: string;
          name: string;
          role: "requester" | "approver" | "admin" | "finance";
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          password_hash: string;
          name: string;
          role: "requester" | "approver" | "admin" | "finance";
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          password_hash?: string;
          name?: string;
          role?: "requester" | "approver" | "admin" | "finance";
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      vendors: {
        Row: {
          id: string;
          name: string;
          email: string;
          phone: string | null;
          address: string | null;
          category: string | null;
          rating: number | null;
          lead_time_days: number | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
          created_by: string;
        };
        Insert: {
          id?: string;
          name: string;
          email: string;
          phone?: string | null;
          address?: string | null;
          category?: string | null;
          rating?: number | null;
          lead_time_days?: number | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
          created_by: string;
        };
        Update: {
          id?: string;
          name?: string;
          email?: string;
          phone?: string | null;
          address?: string | null;
          category?: string | null;
          rating?: number | null;
          lead_time_days?: number | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
          created_by?: string;
        };
      };
      purchase_requests: {
        Row: {
          id: string;
          description: string;
          ai_summary: string | null;
          ai_category: string | null;
          estimated_price: number | null;
          currency: string;
          status:
            | "draft"
            | "pending_approval"
            | "approved"
            | "rejected"
            | "cancelled";
          requester_id: string;
          approved_by: string | null;
          approved_at: string | null;
          rejection_reason: string | null;
          created_at: string;
          updated_at: string;
          created_by: string;
        };
        Insert: {
          id?: string;
          description: string;
          ai_summary?: string | null;
          ai_category?: string | null;
          estimated_price?: number | null;
          currency?: string;
          status?:
            | "draft"
            | "pending_approval"
            | "approved"
            | "rejected"
            | "cancelled";
          requester_id: string;
          approved_by?: string | null;
          approved_at?: string | null;
          rejection_reason?: string | null;
          created_at?: string;
          updated_at?: string;
          created_by: string;
        };
        Update: {
          id?: string;
          description?: string;
          ai_summary?: string | null;
          ai_category?: string | null;
          estimated_price?: number | null;
          currency?: string;
          status?:
            | "draft"
            | "pending_approval"
            | "approved"
            | "rejected"
            | "cancelled";
          requester_id?: string;
          approved_by?: string | null;
          approved_at?: string | null;
          rejection_reason?: string | null;
          created_at?: string;
          updated_at?: string;
          created_by?: string;
        };
      };
      approvals: {
        Row: {
          id: string;
          purchase_request_id: string;
          approver_id: string;
          status: "pending" | "approved" | "rejected";
          comment: string | null;
          decided_at: string | null;
          created_at: string;
          updated_at: string;
          created_by: string;
        };
        Insert: {
          id?: string;
          purchase_request_id: string;
          approver_id: string;
          status?: "pending" | "approved" | "rejected";
          comment?: string | null;
          decided_at?: string | null;
          created_at?: string;
          updated_at?: string;
          created_by: string;
        };
        Update: {
          id?: string;
          purchase_request_id?: string;
          approver_id?: string;
          status?: "pending" | "approved" | "rejected";
          comment?: string | null;
          decided_at?: string | null;
          created_at?: string;
          updated_at?: string;
          created_by?: string;
        };
      };
      purchase_orders: {
        Row: {
          id: string;
          po_number: string;
          purchase_request_id: string;
          vendor_id: string;
          total_amount: number;
          currency: string;
          status:
            | "draft"
            | "issued"
            | "sent"
            | "acknowledged"
            | "received"
            | "completed"
            | "cancelled";
          issued_at: string | null;
          pdf_url: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
          created_by: string;
        };
        Insert: {
          id?: string;
          po_number: string;
          purchase_request_id: string;
          vendor_id: string;
          total_amount: number;
          currency?: string;
          status?:
            | "draft"
            | "issued"
            | "sent"
            | "acknowledged"
            | "received"
            | "completed"
            | "cancelled";
          issued_at?: string | null;
          pdf_url?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
          created_by: string;
        };
        Update: {
          id?: string;
          po_number?: string;
          purchase_request_id?: string;
          vendor_id?: string;
          total_amount?: number;
          currency?: string;
          status?:
            | "draft"
            | "issued"
            | "sent"
            | "acknowledged"
            | "received"
            | "completed"
            | "cancelled";
          issued_at?: string | null;
          pdf_url?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
          created_by?: string;
        };
      };
      goods_receipts: {
        Row: {
          id: string;
          purchase_order_id: string;
          received_by: string;
          received_at: string;
          quantity_received: number;
          photo_url: string | null;
          notes: string | null;
          is_complete: boolean;
          created_at: string;
          updated_at: string;
          created_by: string;
        };
        Insert: {
          id?: string;
          purchase_order_id: string;
          received_by: string;
          received_at: string;
          quantity_received: number;
          photo_url?: string | null;
          notes?: string | null;
          is_complete?: boolean;
          created_at?: string;
          updated_at?: string;
          created_by: string;
        };
        Update: {
          id?: string;
          purchase_order_id?: string;
          received_by?: string;
          received_at?: string;
          quantity_received?: number;
          photo_url?: string | null;
          notes?: string | null;
          is_complete?: boolean;
          created_at?: string;
          updated_at?: string;
          created_by?: string;
        };
      };
      invoices: {
        Row: {
          id: string;
          purchase_order_id: string;
          invoice_number: string;
          vendor_id: string;
          total_amount: number;
          currency: string;
          invoice_date: string;
          due_date: string | null;
          pdf_url: string | null;
          ai_extracted_total: number | null;
          ai_extracted_vendor: string | null;
          ai_extracted_date: string | null;
          status: "pending" | "verified" | "flagged" | "paid";
          validation_notes: string | null;
          created_at: string;
          updated_at: string;
          created_by: string;
        };
        Insert: {
          id?: string;
          purchase_order_id: string;
          invoice_number: string;
          vendor_id: string;
          total_amount: number;
          currency?: string;
          invoice_date: string;
          due_date?: string | null;
          pdf_url?: string | null;
          ai_extracted_total?: number | null;
          ai_extracted_vendor?: string | null;
          ai_extracted_date?: string | null;
          status?: "pending" | "verified" | "flagged" | "paid";
          validation_notes?: string | null;
          created_at?: string;
          updated_at?: string;
          created_by: string;
        };
        Update: {
          id?: string;
          purchase_order_id?: string;
          invoice_number?: string;
          vendor_id?: string;
          total_amount?: number;
          currency?: string;
          invoice_date?: string;
          due_date?: string | null;
          pdf_url?: string | null;
          ai_extracted_total?: number | null;
          ai_extracted_vendor?: string | null;
          ai_extracted_date?: string | null;
          status?: "pending" | "verified" | "flagged" | "paid";
          validation_notes?: string | null;
          created_at?: string;
          updated_at?: string;
          created_by?: string;
        };
      };
      activity_logs: {
        Row: {
          id: string;
          entity_type: string;
          entity_id: string;
          action: string;
          actor_id: string;
          actor_type: "user" | "system" | "ai";
          details: Json | null;
          ip_address: string | null;
          created_at: string;
          created_by: string;
        };
        Insert: {
          id?: string;
          entity_type: string;
          entity_id: string;
          action: string;
          actor_id: string;
          actor_type: "user" | "system" | "ai";
          details?: Json | null;
          ip_address?: string | null;
          created_at?: string;
          created_by: string;
        };
        Update: {
          id?: string;
          entity_type?: string;
          entity_id?: string;
          action?: string;
          actor_id?: string;
          actor_type?: "user" | "system" | "ai";
          details?: Json | null;
          ip_address?: string | null;
          created_at?: string;
          created_by?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      user_role: "requester" | "approver" | "admin" | "finance";
      purchase_request_status:
        | "draft"
        | "pending_approval"
        | "approved"
        | "rejected"
        | "cancelled";
      approval_status: "pending" | "approved" | "rejected";
      purchase_order_status:
        | "draft"
        | "issued"
        | "sent"
        | "acknowledged"
        | "received"
        | "completed"
        | "cancelled";
      invoice_status: "pending" | "verified" | "flagged" | "paid";
      actor_type: "user" | "system" | "ai";
    };
  };
}

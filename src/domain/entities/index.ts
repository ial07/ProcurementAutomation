// Domain Entity Types for AI Procurement Agent
// Based on PRD Section 8: Database Entities

// ============================================
// Enums
// ============================================

export type UserRole = "requester" | "approver" | "admin" | "finance";

export type PurchaseRequestStatus =
  | "draft"
  | "pending_approval"
  | "approved"
  | "rejected"
  | "cancelled";

export type ApprovalStatus = "pending" | "approved" | "rejected";

export type PurchaseOrderStatus =
  | "draft"
  | "issued"
  | "sent"
  | "acknowledged"
  | "received"
  | "completed"
  | "cancelled";

export type InvoiceStatus = "pending" | "verified" | "flagged" | "paid";

export type ActivityAction =
  | "created"
  | "updated"
  | "approved"
  | "rejected"
  | "submitted"
  | "cancelled"
  | "ai_processed";

// ============================================
// Base Entity Interface
// ============================================

export interface BaseEntity {
  id: string; // UUID
  created_at: Date;
  updated_at: Date;
  created_by: string; // User ID
}

// ============================================
// Entity Definitions
// ============================================

export interface User extends Omit<BaseEntity, "created_by"> {
  email: string;
  password_hash: string;
  name: string;
  role: UserRole;
  is_active: boolean;
}

export interface Vendor extends BaseEntity {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  category?: string;
  rating?: number;
  lead_time_days?: number;
  is_active: boolean;
}

export interface PurchaseRequest extends BaseEntity {
  description: string;
  ai_summary?: string;
  ai_category?: string;
  estimated_price?: number;
  currency: string;
  status: PurchaseRequestStatus;
  requester_id: string;
  approved_by?: string;
  approved_at?: Date;
  rejection_reason?: string;
}

export interface Approval extends BaseEntity {
  purchase_request_id: string;
  approver_id: string;
  status: ApprovalStatus;
  comment?: string;
  decided_at?: Date;
}

export interface PurchaseOrder extends BaseEntity {
  po_number: string;
  purchase_request_id: string;
  vendor_id: string;
  total_amount: number;
  currency: string;
  status: PurchaseOrderStatus;
  issued_at?: Date;
  pdf_url?: string;
  notes?: string;
}

export interface GoodsReceipt extends BaseEntity {
  purchase_order_id: string;
  received_by: string;
  received_at: Date;
  quantity_received: number;
  photo_url?: string;
  notes?: string;
  is_complete: boolean;
}

export interface Invoice extends BaseEntity {
  purchase_order_id: string;
  invoice_number: string;
  vendor_id: string;
  total_amount: number;
  currency: string;
  invoice_date: Date;
  due_date?: Date;
  pdf_url?: string;
  ai_extracted_total?: number;
  ai_extracted_vendor?: string;
  ai_extracted_date?: Date;
  status: InvoiceStatus;
  validation_notes?: string;
}

export interface ActivityLog extends Omit<BaseEntity, "updated_at"> {
  entity_type: string;
  entity_id: string;
  action: ActivityAction;
  actor_id: string;
  actor_type: "user" | "system" | "ai";
  details?: Record<string, unknown>;
  ip_address?: string;
}

// ============================================
// DTOs (Data Transfer Objects)
// ============================================

export type CreateUserDTO = Omit<
  User,
  "id" | "created_at" | "updated_at" | "password_hash"
> & {
  password: string;
};

export type UpdateUserDTO = Partial<
  Omit<User, "id" | "created_at" | "updated_at" | "password_hash">
>;

export type CreatePurchaseRequestDTO = Pick<
  PurchaseRequest,
  "description" | "currency"
>;

export type CreateVendorDTO = Omit<Vendor, keyof BaseEntity>;

export type CreatePurchaseOrderDTO = Omit<
  PurchaseOrder,
  keyof BaseEntity | "po_number" | "pdf_url"
>;

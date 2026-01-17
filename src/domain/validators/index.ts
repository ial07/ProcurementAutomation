// Domain Validators using Zod
// These schemas provide runtime validation matching the entity types

import { z } from "zod";

// ============================================
// Enum Schemas
// ============================================

export const userRoleSchema = z.enum([
  "requester",
  "approver",
  "admin",
  "finance",
]);

export const purchaseRequestStatusSchema = z.enum([
  "draft",
  "pending_approval",
  "approved",
  "rejected",
  "cancelled",
]);

export const approvalStatusSchema = z.enum(["pending", "approved", "rejected"]);

export const purchaseOrderStatusSchema = z.enum([
  "draft",
  "issued",
  "sent",
  "acknowledged",
  "received",
  "completed",
  "cancelled",
]);

export const invoiceStatusSchema = z.enum([
  "pending",
  "verified",
  "flagged",
  "paid",
]);

export const activityActionSchema = z.enum([
  "created",
  "updated",
  "approved",
  "rejected",
  "submitted",
  "cancelled",
  "ai_processed",
]);

// ============================================
// Entity Schemas
// ============================================

export const userSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  password_hash: z.string(),
  name: z.string().min(1).max(255),
  role: userRoleSchema,
  is_active: z.boolean(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
});

export const vendorSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(255),
  email: z.string().email(),
  phone: z.string().optional(),
  address: z.string().optional(),
  category: z.string().optional(),
  rating: z.number().min(0).max(5).optional(),
  lead_time_days: z.number().int().positive().optional(),
  is_active: z.boolean(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  created_by: z.string().uuid(),
});

export const purchaseRequestSchema = z.object({
  id: z.string().uuid(),
  description: z.string().min(1),
  ai_summary: z.string().optional(),
  ai_category: z.string().optional(),
  estimated_price: z.number().positive().optional(),
  currency: z.string().length(3).default("IDR"),
  status: purchaseRequestStatusSchema,
  requester_id: z.string().uuid(),
  approved_by: z.string().uuid().optional(),
  approved_at: z.coerce.date().optional(),
  rejection_reason: z.string().optional(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  created_by: z.string().uuid(),
});

export const approvalSchema = z.object({
  id: z.string().uuid(),
  purchase_request_id: z.string().uuid(),
  approver_id: z.string().uuid(),
  status: approvalStatusSchema,
  comment: z.string().optional(),
  decided_at: z.coerce.date().optional(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  created_by: z.string().uuid(),
});

export const purchaseOrderSchema = z.object({
  id: z.string().uuid(),
  po_number: z.string(),
  purchase_request_id: z.string().uuid(),
  vendor_id: z.string().uuid(),
  total_amount: z.number().positive(),
  currency: z.string().length(3),
  status: purchaseOrderStatusSchema,
  issued_at: z.coerce.date().optional(),
  pdf_url: z.string().url().optional(),
  notes: z.string().optional(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  created_by: z.string().uuid(),
});

export const goodsReceiptSchema = z.object({
  id: z.string().uuid(),
  purchase_order_id: z.string().uuid(),
  received_by: z.string().uuid(),
  received_at: z.coerce.date(),
  quantity_received: z.number().int().positive(),
  photo_url: z.string().url().optional(),
  notes: z.string().optional(),
  is_complete: z.boolean(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  created_by: z.string().uuid(),
});

export const invoiceSchema = z.object({
  id: z.string().uuid(),
  purchase_order_id: z.string().uuid(),
  invoice_number: z.string(),
  vendor_id: z.string().uuid(),
  total_amount: z.number().positive(),
  currency: z.string().length(3),
  invoice_date: z.coerce.date(),
  due_date: z.coerce.date().optional(),
  pdf_url: z.string().url().optional(),
  ai_extracted_total: z.number().optional(),
  ai_extracted_vendor: z.string().optional(),
  ai_extracted_date: z.coerce.date().optional(),
  status: invoiceStatusSchema,
  validation_notes: z.string().optional(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date(),
  created_by: z.string().uuid(),
});

export const activityLogSchema = z.object({
  id: z.string().uuid(),
  entity_type: z.string(),
  entity_id: z.string().uuid(),
  action: activityActionSchema,
  actor_id: z.string().uuid(),
  actor_type: z.enum(["user", "system", "ai"]),
  details: z.record(z.string(), z.unknown()).optional(),
  ip_address: z
    .string()
    .regex(/^(?:\d{1,3}\.){3}\d{1,3}$|^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/)
    .optional(),
  created_at: z.coerce.date(),
  created_by: z.string().uuid(),
});

// ============================================
// Input Validation Schemas (for forms/API)
// ============================================

export const createUserInputSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(100),
  name: z.string().min(1).max(255),
  role: userRoleSchema,
});

export const loginInputSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const createPurchaseRequestInputSchema = z.object({
  description: z.string().min(10).max(2000),
  currency: z.string().length(3).default("IDR"),
});

export const createVendorInputSchema = z.object({
  name: z.string().min(1).max(255),
  email: z.string().email(),
  phone: z.string().optional(),
  address: z.string().optional(),
  category: z.string().optional(),
});

export const approvalDecisionInputSchema = z.object({
  purchase_request_id: z.string().uuid(),
  decision: z.enum(["approved", "rejected"]),
  comment: z.string().optional(),
});

// Type exports from schemas
export type CreateUserInput = z.infer<typeof createUserInputSchema>;
export type LoginInput = z.infer<typeof loginInputSchema>;
export type CreatePurchaseRequestInput = z.infer<
  typeof createPurchaseRequestInputSchema
>;
export type CreateVendorInput = z.infer<typeof createVendorInputSchema>;
export type ApprovalDecisionInput = z.infer<typeof approvalDecisionInputSchema>;

// Domain Business Rules
// Centralized business logic that can be reused across the application

import type {
  PurchaseRequest,
  User,
  PurchaseOrder,
  Invoice,
} from "../entities";

// ============================================
// Approval Rules
// ============================================

/**
 * Default threshold for auto-approval (in IDR)
 * Requests below this amount are auto-approved
 */
export const AUTO_APPROVAL_THRESHOLD = 1_000_000; // 1 million IDR

/**
 * Determines if a purchase request can be auto-approved
 */
export function canAutoApprove(
  request: Pick<PurchaseRequest, "estimated_price">,
  threshold: number = AUTO_APPROVAL_THRESHOLD
): boolean {
  if (!request.estimated_price) return false;
  return request.estimated_price <= threshold;
}

/**
 * Checks if a user can approve a purchase request
 */
export function canApproveRequest(
  user: Pick<User, "role" | "id">,
  request: Pick<PurchaseRequest, "requester_id" | "status">
): { allowed: boolean; reason?: string } {
  // Only approvers and admins can approve
  if (user.role !== "approver" && user.role !== "admin") {
    return {
      allowed: false,
      reason: "User does not have approval permissions",
    };
  }

  // Cannot approve own requests
  if (user.id === request.requester_id) {
    return { allowed: false, reason: "Cannot approve your own request" };
  }

  // Can only approve pending requests
  if (request.status !== "pending_approval") {
    return { allowed: false, reason: "Request is not pending approval" };
  }

  return { allowed: true };
}

// ============================================
// Invoice Validation Rules
// ============================================

/**
 * Acceptable variance between PO amount and invoice amount (percentage)
 */
export const INVOICE_VARIANCE_THRESHOLD = 0.05; // 5%

/**
 * Validates invoice against purchase order
 */
export function validateInvoiceAgainstPO(
  invoice: Pick<Invoice, "total_amount" | "currency" | "ai_extracted_total">,
  po: Pick<PurchaseOrder, "total_amount" | "currency">
): { valid: boolean; issues: string[] } {
  const issues: string[] = [];

  // Check currency match
  if (invoice.currency !== po.currency) {
    issues.push(
      `Currency mismatch: Invoice ${invoice.currency}, PO ${po.currency}`
    );
  }

  // Check amount variance
  const invoiceAmount = invoice.ai_extracted_total || invoice.total_amount;
  const variance = Math.abs(invoiceAmount - po.total_amount) / po.total_amount;

  if (variance > INVOICE_VARIANCE_THRESHOLD) {
    issues.push(
      `Amount variance ${(variance * 100).toFixed(1)}% exceeds threshold of ${
        INVOICE_VARIANCE_THRESHOLD * 100
      }%`
    );
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}

// ============================================
// Access Control Rules
// ============================================

/**
 * Role-based permissions matrix
 */
export const PERMISSIONS = {
  requester: {
    canCreateRequest: true,
    canViewOwnRequests: true,
    canViewAllRequests: false,
    canApprove: false,
    canManageVendors: false,
    canManageUsers: false,
    canViewAuditLog: false,
  },
  approver: {
    canCreateRequest: true,
    canViewOwnRequests: true,
    canViewAllRequests: true,
    canApprove: true,
    canManageVendors: false,
    canManageUsers: false,
    canViewAuditLog: true,
  },
  admin: {
    canCreateRequest: true,
    canViewOwnRequests: true,
    canViewAllRequests: true,
    canApprove: true,
    canManageVendors: true,
    canManageUsers: true,
    canViewAuditLog: true,
  },
  finance: {
    canCreateRequest: false,
    canViewOwnRequests: false,
    canViewAllRequests: true,
    canApprove: false,
    canManageVendors: false,
    canManageUsers: false,
    canViewAuditLog: true,
  },
} as const;

/**
 * Check if user has a specific permission
 */
export function hasPermission(
  user: Pick<User, "role">,
  permission: keyof (typeof PERMISSIONS)["admin"]
): boolean {
  return PERMISSIONS[user.role][permission];
}

// ============================================
// PO Number Generation
// ============================================

/**
 * Generates a sequential PO number
 * Format: PO-YYYYMM-XXXX (e.g., PO-202601-0001)
 */
export function generatePONumber(
  sequenceNumber: number,
  date: Date = new Date()
): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const seq = String(sequenceNumber).padStart(4, "0");
  return `PO-${year}${month}-${seq}`;
}

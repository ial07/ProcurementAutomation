// Role-Based Access Control Utilities

import type { UserRole } from "@/domain/entities";
import type { SessionUser } from "./session";
import { NextResponse } from "next/server";

/**
 * Check if a user has one of the required roles
 */
export function hasRole(
  user: SessionUser | null,
  allowedRoles: UserRole[]
): boolean {
  if (!user) return false;
  return allowedRoles.includes(user.role);
}

/**
 * Check if user has permission (returns detailed result)
 */
export function checkAccess(
  user: SessionUser | null,
  allowedRoles: UserRole[]
): { allowed: boolean; reason?: string } {
  if (!user) {
    return { allowed: false, reason: "Authentication required" };
  }

  if (!allowedRoles.includes(user.role)) {
    return {
      allowed: false,
      reason: `Access denied. Required role: ${allowedRoles.join(" or ")}`,
    };
  }

  return { allowed: true };
}

/**
 * API route helper - returns error response if access denied
 */
export function requireRole(
  user: SessionUser | null,
  allowedRoles: UserRole[]
): NextResponse | null {
  const { allowed, reason } = checkAccess(user, allowedRoles);

  if (!allowed) {
    return NextResponse.json({ error: reason }, { status: user ? 403 : 401 });
  }

  return null; // Access granted
}

/**
 * Role hierarchy for permission inheritance
 */
export const ROLE_HIERARCHY: Record<UserRole, number> = {
  requester: 1,
  approver: 2,
  finance: 2,
  admin: 3,
};

/**
 * Check if user role is at least the required level
 */
export function hasMinimumRole(
  user: SessionUser | null,
  minimumRole: UserRole
): boolean {
  if (!user) return false;
  return ROLE_HIERARCHY[user.role] >= ROLE_HIERARCHY[minimumRole];
}

/**
 * Route config for protected routes
 */
export const PROTECTED_ROUTES = {
  // Routes accessible by all authenticated users
  authenticated: ["/dashboard"],

  // Routes by role
  requester: ["/dashboard/requests"],
  approver: ["/dashboard/approvals", "/dashboard/requests"],
  admin: ["/dashboard/admin", "/dashboard/users", "/dashboard/vendors"],
  finance: ["/dashboard/invoices", "/dashboard/reports"],
} as const;

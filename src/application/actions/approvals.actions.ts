"use server";

import { ApprovalRepository } from "@/data/repositories/approval.repository";
import { PurchaseRequestRepository } from "@/data/repositories/purchase-request.repository";
import { eventService } from "@/application/services/event.service";
import { revalidatePath } from "next/cache";

const approvalRepository = new ApprovalRepository();
const prRepository = new PurchaseRequestRepository();

import { getSession } from "@/lib/auth/session";

export async function getPendingApprovals(approverId: string) {
  const session = await getSession();
  if (!session) return [];

  // Admins and Approvers see ALL pending approvals
  // This allows any approver to action any request (simpler for MVP)
  if (session.role === "admin" || session.role === "approver") {
    return approvalRepository.findAllPending();
  }

  // Others see only assigned approvals
  return approvalRepository.findMyPending(approverId);
}

export async function approveRequest(data: {
  prId: string;
  approvalId: string;
  comment?: string;
  approverId: string;
}) {
  const { prId, approvalId, comment, approverId } = data;

  // 1. Update Approval Record
  await approvalRepository.update(approvalId, {
    status: "approved",
    decided_at: new Date().toISOString(),
    comment,
  });

  // 2. Update PR Status
  await prRepository.updateStatus(prId, "approved", {
    approved_by: approverId,
    approved_at: new Date().toISOString(),
  });

  // 3. Log Activity & Trigger Notification
  await eventService.publishEvent({
    eventName: "PURCHASE_REQUEST_APPROVED",
    entityType: "purchase_request",
    entityId: prId,
    actorId: approverId,
    actorType: "user",
    details: {
      approval_id: approvalId,
      comment: comment || null,
    },
  });

  revalidatePath("/dashboard/approvals");
  revalidatePath("/dashboard/requests");
  return { success: true };
}

export async function rejectRequest(data: {
  prId: string;
  approvalId: string;
  comment: string;
  rejectorId?: string;
}) {
  const { prId, approvalId, comment, rejectorId } = data;

  // 1. Update Approval Record
  await approvalRepository.update(approvalId, {
    status: "rejected",
    decided_at: new Date().toISOString(),
    comment,
  });

  // 2. Update PR Status
  await prRepository.updateStatus(prId, "rejected", {
    rejection_reason: comment,
  });

  // 3. Log Activity & Trigger Notification
  await eventService.publishEvent({
    eventName: "PURCHASE_REQUEST_REJECTED",
    entityType: "purchase_request",
    entityId: prId,
    actorId: rejectorId || "UNKNOWN",
    actorType: "user",
    details: {
      approval_id: approvalId,
      reason: comment,
    },
  });

  revalidatePath("/dashboard/approvals");
  revalidatePath("/dashboard/requests");
  return { success: true };
}

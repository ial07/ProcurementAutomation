"use server";

import {
  PurchaseRequestRepository,
  type PRStatus,
} from "@/data/repositories/purchase-request.repository";
import { ApprovalRepository } from "@/data/repositories/approval.repository";
import { UserRepository } from "@/data/repositories/user.repository";
import {
  requiresApproval,
  DEFAULT_APPROVER_ROLE,
} from "@/lib/config/thresholds";
import { eventService } from "@/application/services/event.service";
import { revalidatePath } from "next/cache";

const prRepository = new PurchaseRequestRepository();
const approvalRepository = new ApprovalRepository();
const userRepository = new UserRepository();

export async function getMyPurchaseRequests(userId: string) {
  if (!userId) return [];
  return prRepository.findByRequester(userId);
}

export async function getPurchaseRequestById(id: string) {
  return prRepository.findByIdWithRelations(id);
}

export async function createPurchaseRequest(
  data: Parameters<typeof prRepository.create>[0]
) {
  // 1. Create the Purchase Request
  const result = await prRepository.create(data);

  const estimatedPrice = data.estimated_price || 0;
  const currency = data.currency || "IDR";
  const requesterId = data.requester_id;

  // 2. Check if auto-approve or needs manual approval
  if (!requiresApproval(estimatedPrice, currency)) {
    // AUTO-APPROVE: Below threshold
    // We set approved_by to null because it's a system approval, not a specific user.
    await prRepository.updateStatus(result.id, "approved", {
      approved_by: undefined,
      approved_at: new Date().toISOString(),
    });

    // Log auto-approval activity
    await eventService.publishEvent({
      eventName: "PURCHASE_REQUEST_AUTO_APPROVED",
      entityType: "purchase_request",
      entityId: result.id,
      actorId: requesterId,
      actorType: "system",
      details: {
        reason: `Amount ${estimatedPrice} ${currency} is below auto-approval threshold`,
      },
    });
  } else {
    // REQUIRES APPROVAL: Above threshold
    const approvers = await userRepository.findByRole(DEFAULT_APPROVER_ROLE);

    if (approvers.length > 0) {
      const assignedApprover = approvers[0]; // Simple assignment for MVP

      // Create approval record
      await approvalRepository.create({
        purchase_request_id: result.id,
        approver_id: assignedApprover.id,
        status: "pending",
        comment: null,
        decided_at: null,
        created_by: requesterId,
      });

      // Update PR status to pending_approval
      await prRepository.updateStatus(result.id, "pending_approval");

      // Log approval request activity
      await eventService.publishEvent({
        eventName: "PURCHASE_REQUEST_CREATED",
        entityType: "purchase_request",
        entityId: result.id,
        actorId: requesterId,
        actorType: "user",
        details: {
          assigned_to: assignedApprover.id,
          amount: estimatedPrice,
          currency: currency,
        },
      });
    } else {
      // No approvers found - log warning
      console.warn("No approvers found for purchase request:", result.id);
      await eventService.publishEvent({
        eventName: "NO_APPROVER_ASSIGNED",
        entityType: "purchase_request",
        entityId: result.id,
        actorId: requesterId,
        actorType: "system",
        details: {
          warning: "No users with approver role found",
        },
      });
    }
  }

  revalidatePath("/dashboard/requests");
  revalidatePath("/dashboard/approvals");
  return result;
}

export async function updatePurchaseRequestStatus(
  id: string,
  status: PRStatus,
  extra?: {
    approved_by?: string;
    approved_at?: string;
    rejection_reason?: string;
  }
) {
  const result = await prRepository.updateStatus(id, status, extra);
  revalidatePath("/dashboard/requests");
  revalidatePath(`/dashboard/requests/${id}`);
  return result;
}

export async function assignVendor(
  prId: string,
  vendorId: string,
  aiRecommendation?: Record<string, unknown>
) {
  const result = await prRepository.updateVendor(
    prId,
    vendorId,
    aiRecommendation
  );
  revalidatePath("/dashboard/requests");
  revalidatePath(`/dashboard/requests/${prId}`);
  return result;
}

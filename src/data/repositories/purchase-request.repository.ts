import { BaseRepository, type BaseEntity } from "./base.repository";
import type { PurchaseRequest } from "@/domain/entities";

// Enums from DB schema
export type PRStatus =
  | "draft"
  | "pending_approval"
  | "approved"
  | "rejected"
  | "cancelled";

export interface PurchaseRequestRecord extends BaseEntity {
  description: string;
  ai_summary: string | null;
  ai_category: string | null;
  estimated_price: number | null;
  currency: string;
  status: PRStatus;
  requester_id: string;
  approved_by: string | null;
  approved_at: string | null;
  rejection_reason: string | null;
  created_by: string;
  vendor_id: string | null;
  ai_vendor_recommendation: Record<string, unknown> | null;

  // Joins
  requester?: {
    name: string;
    email: string;
  };
  approver?: {
    name: string;
    email: string;
  };
  vendor?: {
    name: string;
    email: string;
    category: string | null;
  };
}

export class PurchaseRequestRepository extends BaseRepository<PurchaseRequestRecord> {
  protected tableName = "purchase_requests";

  /**
   * Find purchase requests by requester
   */
  async findByRequester(userId: string): Promise<PurchaseRequestRecord[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (this.client as any)
      .from(this.tableName)
      .select("*, requester:users!requester_id(name, email)")
      .eq("requester_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data as PurchaseRequestRecord[];
  }

  /**
   * Find pending approvals for an approver (logic mainly handled by service/query,
   * but repository provides the data access.
   * Note: In real world, approver might see ALL pending or specific ones.
   * For MVP, we show all pending to approvers)
   */
  async findAllPending(): Promise<PurchaseRequestRecord[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (this.client as any)
      .from(this.tableName)
      .select("*, requester:users!requester_id(name, email)")
      .eq("status", "pending_approval")
      .order("created_at", { ascending: true });

    if (error) throw error;
    return data as PurchaseRequestRecord[];
  }

  /**
   * Find details by ID with relations
   */
  async findByIdWithRelations(
    id: string
  ): Promise<PurchaseRequestRecord | null> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (this.client as any)
      .from(this.tableName)
      .select(
        `
        *,
        requester:users!requester_id(name, email),
        approver:users!approved_by(name, email)
      `
      )
      .eq("id", id)
      .single();

    if (error) {
      if (error.code === "PGRST116") return null;
      throw error;
    }
    return data as PurchaseRequestRecord;
  }

  /**
   * Update request status
   */
  async updateStatus(
    id: string,
    status: PRStatus,
    extra?: {
      approved_by?: string;
      approved_at?: string;
      rejection_reason?: string;
    }
  ): Promise<PurchaseRequestRecord> {
    const updates = {
      status,
      updated_at: new Date().toISOString(),
      ...extra,
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (this.client as any)
      .from(this.tableName)
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return data as PurchaseRequestRecord;
  }

  /**
   * Update vendor assignment for a purchase request
   */
  async updateVendor(
    id: string,
    vendorId: string,
    aiRecommendation?: Record<string, unknown>
  ): Promise<PurchaseRequestRecord> {
    const updates: Record<string, unknown> = {
      vendor_id: vendorId,
      updated_at: new Date().toISOString(),
    };

    if (aiRecommendation) {
      updates.ai_vendor_recommendation = aiRecommendation;
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (this.client as any)
      .from(this.tableName)
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return data as PurchaseRequestRecord;
  }
}

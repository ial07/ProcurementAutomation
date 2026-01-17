import { BaseRepository, type BaseEntity } from "./base.repository";

export type ApprovalStatus = "pending" | "approved" | "rejected";

export interface ApprovalRecord extends BaseEntity {
  purchase_request_id: string;
  approver_id: string;
  status: ApprovalStatus;
  comment: string | null;
  decided_at: string | null;
  created_by: string;
}

export class ApprovalRepository extends BaseRepository<ApprovalRecord> {
  protected tableName = "approvals";

  /**
   * Find approvals for a specific purchase request
   */
  async findByPurchaseRequest(prId: string): Promise<ApprovalRecord[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (this.client as any)
      .from(this.tableName)
      .select("*, approver:users!approver_id(name, email)")
      .eq("purchase_request_id", prId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data as ApprovalRecord[];
  }

  /**
   * Find pending actions for an approver
   */
  async findMyPending(approverId: string): Promise<ApprovalRecord[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (this.client as any)
      .from(this.tableName)
      .select("*, purchase_request:purchase_requests(*)")
      .eq("approver_id", approverId)
      .eq("status", "pending");

    if (error) throw error;
    return data as ApprovalRecord[];
  }

  /**
   * Find ALL pending approvals (for admin)
   */
  async findAllPending(): Promise<ApprovalRecord[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (this.client as any)
      .from(this.tableName)
      .select("*, purchase_request:purchase_requests(*)")
      .eq("status", "pending")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data as ApprovalRecord[];
  }
}

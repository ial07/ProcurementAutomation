import { BaseRepository, type BaseEntity } from "./base.repository";

export type POStatus =
  | "draft"
  | "issued"
  | "sent"
  | "acknowledged"
  | "received"
  | "completed"
  | "cancelled";

export interface PurchaseOrderRecord extends BaseEntity {
  po_number: string;
  purchase_request_id: string;
  vendor_id: string;
  total_amount: number;
  currency: string;
  status: POStatus;
  issued_at: string | null;
  pdf_url: string | null;
  notes: string | null;
  created_by: string;

  // Joins
  vendor?: {
    name: string;
    email: string;
  };
}

export class PurchaseOrderRepository extends BaseRepository<PurchaseOrderRecord> {
  protected tableName = "purchase_orders";

  /**
   * Generate a simple unique PO number (e.g., PO-YYYYMMDD-XXXX)
   * Note: In production, use a database sequence or dedicated table to avoid potential race conditions if high volume.
   */
  async generatePONumber(): Promise<string> {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const prefix = `PO-${date}-`;

    // Get last PO for today to determine sequence
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (this.client as any)
      .from(this.tableName)
      .select("po_number")
      .ilike("po_number", `${prefix}%`)
      .order("created_at", { ascending: false })
      .limit(1);

    if (error && error.code !== "PGRST116") {
      // If error (other than not found), default to random or timestamp fallback
      return `${prefix}${Date.now().toString().slice(-4)}`;
    }

    let sequence = 1;
    if (data && data.length > 0) {
      const lastNumber = data[0].po_number.split("-").pop();
      sequence = parseInt(lastNumber || "0") + 1;
    }

    return `${prefix}${sequence.toString().padStart(4, "0")}`;
  }

  /**
   * Find POs by vendor
   */
  async findByVendor(vendorId: string): Promise<PurchaseOrderRecord[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (this.client as any)
      .from(this.tableName)
      .select("*")
      .eq("vendor_id", vendorId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data as PurchaseOrderRecord[];
  }
}

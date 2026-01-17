import { BaseRepository, type BaseEntity } from "./base.repository";

export interface GoodsReceiptRecord extends BaseEntity {
  purchase_order_id: string;
  received_by: string;
  received_at: string;
  quantity_received: number; // Placeholder for now (1 for full delivery of PR)
  photo_url: string | null;
  notes: string | null;
  is_complete: boolean;
  created_by: string;

  // Joins
  receiver?: {
    name: string;
    email: string;
  };
}

export class GoodsReceiptRepository extends BaseRepository<GoodsReceiptRecord> {
  protected tableName = "goods_receipts";

  async findByPO(poId: string): Promise<GoodsReceiptRecord[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (this.client as any)
      .from(this.tableName)
      .select("*, receiver:users!received_by(name, email)")
      .eq("purchase_order_id", poId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data as GoodsReceiptRecord[];
  }
}

import { BaseRepository, type BaseEntity } from "./base.repository";

export type InvoiceStatus =
  | "pending"
  | "verified"
  | "flagged"
  | "approved"
  | "rejected"
  | "paid";

export interface InvoiceRecord extends BaseEntity {
  purchase_order_id: string;
  invoice_number: string;
  vendor_id: string;
  total_amount: number;
  currency: string;
  invoice_date: string;
  due_date: string | null;
  pdf_url: string | null;

  // AI Extraction Results
  ai_extracted_total: number | null;
  ai_extracted_vendor: string | null;
  ai_extracted_date: string | null;

  status: InvoiceStatus;
  validation_notes: string | null;
  created_by: string;

  // Joins
  purchase_order?: {
    po_number: string;
    total_amount: number; // for validation
  };
  vendor?: {
    name: string;
  };
}

export class InvoiceRepository extends BaseRepository<InvoiceRecord> {
  protected tableName = "invoices";

  async findByPO(poId: string): Promise<InvoiceRecord[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (this.client as any)
      .from(this.tableName)
      .select(
        `
        *, 
        purchase_order:purchase_orders!purchase_order_id(po_number, total_amount),
        vendor:vendors!vendor_id(name)
      `
      )
      .eq("purchase_order_id", poId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data as InvoiceRecord[];
  }

  async findAllWithRelations(): Promise<InvoiceRecord[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (this.client as any)
      .from(this.tableName)
      .select(
        `
        *,
        purchase_order:purchase_orders!purchase_order_id(po_number, total_amount),
        vendor:vendors!vendor_id(name)
      `
      )
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data as InvoiceRecord[];
  }
}

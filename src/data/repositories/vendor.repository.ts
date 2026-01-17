import { BaseRepository, type BaseEntity } from "./base.repository";
import type { Vendor } from "@/domain/entities";

export interface VendorRecord extends BaseEntity {
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  category: string | null;
  rating: number | null;
  lead_time_days: number | null;
  is_active: boolean;
  created_by: string;
}

export class VendorRepository extends BaseRepository<VendorRecord> {
  protected tableName = "vendors";

  /**
   * Find vendors with optional filters
   */
  async findAllWithFilters(filters?: {
    category?: string;
    isActive?: boolean;
    search?: string;
  }): Promise<VendorRecord[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let query = (this.client as any)
      .from(this.tableName)
      .select("*")
      .order("name", { ascending: true });

    if (filters?.category) {
      query = query.eq("category", filters.category);
    }

    if (filters?.isActive !== undefined) {
      query = query.eq("is_active", filters.isActive);
    }

    if (filters?.search) {
      query = query.ilike("name", `%${filters.search}%`);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data as VendorRecord[];
  }

  /**
   * Update vendor rating
   */
  async updateRating(id: string, rating: number): Promise<VendorRecord> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (this.client as any)
      .from(this.tableName)
      .update({
        rating,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return data as VendorRecord;
  }

  /**
   * Find vendors by category (for AI recommendation matching)
   */
  async findByCategory(category: string): Promise<VendorRecord[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (this.client as any)
      .from(this.tableName)
      .select("*")
      .eq("is_active", true)
      .ilike("category", `%${category}%`)
      .order("rating", { ascending: false, nullsFirst: false });

    if (error) throw error;
    return data as VendorRecord[];
  }

  /**
   * Find all active vendors (fallback when no category match)
   */
  async findAllActive(): Promise<VendorRecord[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (this.client as any)
      .from(this.tableName)
      .select("*")
      .eq("is_active", true)
      .order("rating", { ascending: false, nullsFirst: false });

    if (error) throw error;
    return data as VendorRecord[];
  }
}

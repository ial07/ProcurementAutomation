import { BaseRepository, type BaseEntity } from "./base.repository";
import type { Json } from "@/lib/supabase/database.types";

export type ActorType = "user" | "system" | "ai";

export interface ActivityLogRecord extends BaseEntity {
  entity_type: string;
  entity_id: string;
  action: string;
  actor_id: string;
  actor_type: ActorType;
  details: Json | null;
  ip_address: string | null;
  created_by: string;
  actor?: {
    name: string;
    email: string;
  };
}

export type ActivityLogInsert = Omit<
  ActivityLogRecord,
  "id" | "created_at" | "updated_at"
>;

export class ActivityLogRepository extends BaseRepository<ActivityLogRecord> {
  protected tableName = "activity_logs";

  /**
   * Map event names to valid DB enum values
   */
  private mapEventToAction(eventName: string): string {
    const mapping: Record<string, string> = {
      // PR Events
      PURCHASE_REQUEST_CREATED: "created",
      PURCHASE_REQUEST_APPROVED: "approved",
      PURCHASE_REQUEST_REJECTED: "rejected",
      PURCHASE_REQUEST_AUTO_APPROVED: "approved",
      NO_APPROVER_ASSIGNED: "created",

      // PO Events
      PURCHASE_ORDER_GENERATED: "created",
      PO_GENERATED: "created",

      // Goods & Invoice Events
      GOODS_RECEIVED: "updated",
      INVOICE_UPLOADED: "ai_processed",

      // Fallback for direct action names
      APPROVED: "approved",
      REJECTED: "rejected",
      CREATED: "created",
      UPDATED: "updated",
    };

    return mapping[eventName] || eventName.toLowerCase();
  }

  /**
   * Log an activity event
   */
  async logActivity(data: {
    entityType: string;
    entityId: string;
    action: string;
    actorId: string;
    actorType?: ActorType;
    details?: Record<string, unknown>;
    ipAddress?: string;
  }): Promise<ActivityLogRecord> {
    const insertData: ActivityLogInsert = {
      entity_type: data.entityType,
      entity_id: data.entityId,
      action: this.mapEventToAction(data.action),
      actor_id: data.actorId,
      actor_type: data.actorType || "user",
      details: (data.details as Json) || null,
      ip_address: data.ipAddress || null,
      created_by: data.actorId,
    };

    return this.create(insertData);
  }

  /**
   * Find logs for a specific entity
   */
  async findByEntity(
    entityType: string,
    entityId: string
  ): Promise<ActivityLogRecord[]> {
    const { data, error } = await (this.client as any)
      .from(this.tableName)
      .select("*, actor:users!actor_id(name, email)")
      .eq("entity_type", entityType)
      .eq("entity_id", entityId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data as ActivityLogRecord[];
  }

  /**
   * Get recent logs globally
   */
  async getRecentLogs(limit: number = 50): Promise<ActivityLogRecord[]> {
    const { data, error } = await (this.client as any)
      .from(this.tableName)
      .select("*, actor:users!actor_id(name, email)")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data as ActivityLogRecord[];
  }
}

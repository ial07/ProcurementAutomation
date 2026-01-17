import {
  ActivityLogRepository,
  ActorType,
} from "@/data/repositories/activity-log.repository";
import { NotificationService } from "./notification.service";

const logRepository = new ActivityLogRepository();
const notificationService = new NotificationService();

export class EventService {
  /**
   * Publish an event to the system.
   * This handles both persistent logging and side-effect notifications.
   */
  async publishEvent(data: {
    eventName: string; // e.g., "PR_CREATED", "PO_ISSUED"
    entityType: string;
    entityId: string;
    actorId: string;
    actorType?: ActorType;
    details?: Record<string, unknown>;
    ipAddress?: string;
  }) {
    // 1. Log Activity
    await logRepository.logActivity({
      entityType: data.entityType,
      entityId: data.entityId,
      action: data.eventName,
      actorId: data.actorId,
      actorType: data.actorType,
      details: data.details,
      ipAddress: data.ipAddress,
    });

    // 2. Handle Notifications (Side Effects)
    // We intentionally don't await this if we want it backgrounded,
    // but Next.js server actions finish quickly so we might as well await for simplicity/safety nicely.
    try {
      await this.handleNotifications(
        data.eventName,
        data.entityId,
        data.actorId,
        data.details
      );
    } catch (error) {
      console.error(
        "Failed to send notification for event:",
        data.eventName,
        error
      );
      // Don't throw, as the main action (logging) succeeded.
    }
  }

  private async handleNotifications(
    eventName: string,
    entityId: string,
    actorId: string,
    details?: any
  ) {
    switch (eventName) {
      case "PURCHASE_REQUEST_CREATED":
        await notificationService.notifyPRCreated(entityId, actorId);
        break;
      case "PURCHASE_REQUEST_APPROVED":
        await notificationService.notifyPRApproved(entityId, actorId);
        break;
      case "PURCHASE_REQUEST_REJECTED":
        await notificationService.notifyPRRejected(entityId, actorId);
        break;
      case "PURCHASE_ORDER_GENERATED":
        // details might contain poNumber or vendorName if we passed it
        const poNumber = details?.po_number || entityId;
        const vendorName = details?.vendor_name || "Unknown Vendor";
        await notificationService.notifyPOIssued(poNumber, vendorName);
        break;
      default:
        // No notification for this event
        break;
    }
  }
}

export const eventService = new EventService();

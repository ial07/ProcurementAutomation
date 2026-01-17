"use server";

import { ActivityLogRepository } from "@/data/repositories/activity-log.repository";
import { getSession } from "@/lib/auth/session";
import { revalidatePath } from "next/cache";
import { APPROVAL_THRESHOLDS } from "@/lib/config/thresholds";
import { eventService } from "@/application/services/event.service";

const logRepository = new ActivityLogRepository();

export type SystemSettings = {
  approval_thresholds: Record<string, number>;
  auto_approval_enabled: boolean;
};

const DEFAULT_SETTINGS: SystemSettings = {
  approval_thresholds: { ...APPROVAL_THRESHOLDS },
  auto_approval_enabled: true,
};

// We use a dummy ID to track "System Settings" as an entity in logs
const SETTINGS_ENTITY_ID = "00000000-0000-0000-0000-000000000000";

export async function getSystemSettings(): Promise<SystemSettings> {
  const session = await getSession();
  if (!session) return DEFAULT_SETTINGS;

  // Retrieve the latest settings update log
  const logs = await logRepository.findByEntity(
    "system_settings",
    SETTINGS_ENTITY_ID
  );

  if (logs.length > 0 && logs[0].details) {
    // Cast and merge with default to ensure structure
    const savedSettings = logs[0].details as Partial<SystemSettings>;
    return {
      approval_thresholds: {
        ...DEFAULT_SETTINGS.approval_thresholds,
        ...savedSettings.approval_thresholds,
      },
      auto_approval_enabled: savedSettings.auto_approval_enabled ?? true,
    };
  }

  return DEFAULT_SETTINGS;
}

export async function saveSystemSettings(settings: SystemSettings) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    throw new Error("Unauthorized");
  }

  // Log the update - this ACTS as the persistence layer
  await eventService.publishEvent({
    eventName: "SETTINGS_UPDATED",
    entityType: "system_settings",
    entityId: SETTINGS_ENTITY_ID,
    actorId: session.id,
    actorType: "user",
    details: settings,
  });

  revalidatePath("/dashboard/settings");
  return { success: true };
}

"use server";

import { ActivityLogRepository } from "@/data/repositories/activity-log.repository";

const repository = new ActivityLogRepository();

export async function getActivityLogs(entityType: string, entityId: string) {
  if (!entityType || !entityId) return [];
  return repository.findByEntity(entityType, entityId);
}

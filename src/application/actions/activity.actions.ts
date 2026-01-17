"use server";

import { ActivityLogRepository } from "@/data/repositories/activity-log.repository";

const logRepository = new ActivityLogRepository();

export async function getRecentActivity(limit: number = 50) {
  return logRepository.getRecentLogs(limit);
}

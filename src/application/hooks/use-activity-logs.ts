import { useQuery } from "@tanstack/react-query";
import { getActivityLogs } from "@/application/actions/activity-logs.actions";

export function useActivityLogs(entityType: string, entityId: string) {
  return useQuery({
    queryKey: ["activity_logs", entityType, entityId],
    queryFn: () => getActivityLogs(entityType, entityId),
    enabled: !!entityType && !!entityId,
  });
}

"use client";

import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { Loader2, Activity, User, Monitor, Bot } from "lucide-react";
import { getRecentActivity } from "@/application/actions/activity.actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function ActivityLogPage() {
  const { data: logs, isLoading } = useQuery({
    queryKey: ["activity-logs"],
    queryFn: () => getRecentActivity(100),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          AI Activity Log
        </h1>
        <p className="text-muted-foreground">
          Track all AI and user actions in the system.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-indigo-500" />
            AI & System Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
            </div>
          ) : !logs || logs.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              No AI or user activity recorded yet.
            </div>
          ) : (
            <div className="space-y-6">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="relative flex gap-4 pb-6 last:pb-0 border-l border-slate-200 dark:border-slate-800 ml-4 pl-6 last:border-0"
                >
                  <div className="absolute -left-[9px] top-1">
                    <ActorIcon type={log.actor_type} />
                  </div>

                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                        {formatActionName(log.action)}
                      </span>
                      <Badge variant="outline" className="text-xs">
                        {log.entity_type.replace("_", " ")}
                      </Badge>
                      <span className="text-xs text-slate-500 ml-auto">
                        {format(new Date(log.created_at), "MMM d, yyyy h:mm a")}
                      </span>
                    </div>

                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Performed by{" "}
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {log.actor?.name || log.actor_id}
                      </span>
                    </p>

                    {log.details && (
                      <div className="mt-2 bg-slate-50 dark:bg-slate-900/50 p-2 rounded-md text-xs font-mono text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800">
                        <pre className="whitespace-pre-wrap">
                          {JSON.stringify(log.details, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ActorIcon({ type }: { type: string }) {
  if (type === "system") {
    return (
      <div className="h-4 w-4 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center ring-4 ring-white dark:ring-slate-950">
        <Monitor className="h-3 w-3 text-slate-600 dark:text-slate-300" />
      </div>
    );
  }
  if (type === "ai") {
    return (
      <div className="h-4 w-4 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center ring-4 ring-white dark:ring-slate-950">
        <Bot className="h-3 w-3 text-indigo-600 dark:text-indigo-300" />
      </div>
    );
  }
  return (
    <div className="h-4 w-4 rounded-full bg-emerald-100 dark:bg-emerald-900 flex items-center justify-center ring-4 ring-white dark:ring-slate-950">
      <User className="h-3 w-3 text-emerald-600 dark:text-emerald-300" />
    </div>
  );
}

function formatActionName(action: string) {
  return action
    .split("_")
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(" ");
}

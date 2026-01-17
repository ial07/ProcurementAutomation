import { getSession } from "@/lib/auth/session";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { hasPermission, PERMISSIONS } from "@/domain/rules";

export default async function DashboardPage() {
  const session = await getSession();

  if (!session) {
    return null;
  }

  const permissions = PERMISSIONS[session.role];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Welcome, {session.name} ✨
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          Your AI-powered procurement assistant is ready. Role:{" "}
          <span className="font-medium capitalize">{session.role}</span>
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
              Your Role
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize">{session.role}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
              Session ID
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm font-mono text-slate-600 dark:text-slate-400 truncate">
              {session.id.slice(0, 8)}...
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
              Email
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm truncate">{session.email}</div>
          </CardContent>
        </Card>
      </div>

      {/* Permissions Overview */}
      <Card>
        <CardHeader>
          <CardTitle>AI Capabilities</CardTitle>
          <CardDescription>
            Based on your role, AI can assist you with the following
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 md:grid-cols-2">
            {Object.entries(permissions).map(([permission, hasAccess]) => (
              <div
                key={permission}
                className={`flex items-center gap-2 p-2 rounded ${
                  hasAccess
                    ? "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400"
                    : "bg-slate-50 text-slate-400 dark:bg-slate-800/50"
                }`}
              >
                <span className="text-lg">{hasAccess ? "✓" : "✗"}</span>
                <span className="text-sm">
                  {permission
                    .replace(/([A-Z])/g, " $1")
                    .replace(/^./, (str) => str.toUpperCase())}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

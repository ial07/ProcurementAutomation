import { getSession } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { DashboardNav } from "@/components/layout/dashboard-nav";
import { PageTransition } from "@/components/ui/page-transition";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
        <div className="container flex h-14 items-center px-4">
          <div className="flex items-center gap-2 font-semibold">
            <span className="text-blue-600">AI</span>
            <span className="dark:text-white">Procurement</span>
          </div>
          <div className="ml-auto flex items-center gap-4">
            <span className="text-sm text-slate-600 dark:text-slate-400">
              {session.name}
            </span>
            <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 capitalize">
              {session.role}
            </span>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r bg-sidebar md:block">
          <DashboardNav userRole={session.role} />
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8 bg-muted/20 min-h-[calc(100vh-3.5rem)]">
          <PageTransition>{children}</PageTransition>
        </main>
      </div>
    </div>
  );
}

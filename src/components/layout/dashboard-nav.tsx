"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLogout } from "@/application/hooks/use-session";
import type { UserRole } from "@/domain/entities";
import { Button } from "@/components/ui/button";
import {
  Home,
  FileText,
  CheckSquare,
  Users,
  Building2,
  Receipt,
  LogOut,
  Settings,
  Activity,
} from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  roles: UserRole[];
}

const navItems: NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: <Home className="h-4 w-4" />,
    roles: ["requester", "approver", "admin", "finance"],
  },
  {
    href: "/dashboard/requests",
    label: "Purchase Requests",
    icon: <FileText className="h-4 w-4" />,
    roles: ["requester", "approver", "admin"],
  },
  {
    href: "/dashboard/approvals",
    label: "Approvals",
    icon: <CheckSquare className="h-4 w-4" />,
    roles: ["approver", "admin"],
  },
  {
    href: "/dashboard/vendors",
    label: "Vendors",
    icon: <Building2 className="h-4 w-4" />,
    roles: ["admin"],
  },
  {
    href: "/dashboard/invoices",
    label: "Invoices",
    icon: <Receipt className="h-4 w-4" />,
    roles: ["admin", "finance"],
  },
  {
    href: "/dashboard/users",
    label: "Users",
    icon: <Users className="h-4 w-4" />,
    roles: ["admin"],
  },
  {
    href: "/dashboard/activity",
    label: "Activity Log",
    icon: <Activity className="h-4 w-4" />,
    roles: ["admin"],
  },
  {
    href: "/dashboard/settings",
    label: "Settings",
    icon: <Settings className="h-4 w-4" />,
    roles: ["admin"],
  },
];

interface DashboardNavProps {
  userRole: UserRole;
}

export function DashboardNav({ userRole }: DashboardNavProps) {
  const pathname = usePathname();
  const { logout } = useLogout();

  // Filter nav items based on user role
  const visibleItems = navItems.filter((item) => item.roles.includes(userRole));

  return (
    <nav className="flex flex-col h-full p-4">
      <div className="flex-1 space-y-1">
        <div className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground/50">
          Menu
        </div>
        {visibleItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-primary/10 text-primary shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <span
                className={`transition-transform duration-200 ${
                  isActive ? "scale-105" : "group-hover:scale-105"
                }`}
              >
                {item.icon}
              </span>
              {item.label}
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              )}
            </Link>
          );
        })}
      </div>

      <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
        <Button
          variant="ghost"
          className="w-full justify-start text-slate-600 hover:text-red-600 dark:text-slate-400"
          onClick={logout}
        >
          <LogOut className="h-4 w-4 mr-3" />
          Sign Out
        </Button>
      </div>
    </nav>
  );
}

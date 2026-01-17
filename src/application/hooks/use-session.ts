"use client";

// useSession Hook
// Client-side session management with TanStack Query

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { queryKeys } from "./use-query-config";
import type { UserRole } from "@/domain/entities";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

interface SessionResponse {
  user: SessionUser | null;
}

async function fetchSession(): Promise<SessionUser | null> {
  const response = await fetch("/api/auth/session");
  if (!response.ok) {
    return null;
  }
  const data: SessionResponse = await response.json();
  return data.user;
}

export function useSession() {
  const query = useQuery({
    queryKey: queryKeys.session.current,
    queryFn: fetchSession,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false,
  });

  return {
    user: query.data ?? null,
    isLoading: query.isLoading,
    isAuthenticated: !!query.data,
    error: query.error,
    refetch: query.refetch,
  };
}

export function useRequireAuth(allowedRoles?: UserRole[]) {
  const router = useRouter();
  const { user, isLoading, isAuthenticated } = useSession();

  // Redirect if not authenticated (after loading)
  if (!isLoading && !isAuthenticated) {
    router.push("/login");
  }

  // Check role if specified
  const hasAccess = !allowedRoles || (user && allowedRoles.includes(user.role));

  return {
    user,
    isLoading,
    isAuthenticated,
    hasAccess,
  };
}

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    queryClient.setQueryData(queryKeys.session.current, null);
    router.push("/login");
  };

  return { logout };
}

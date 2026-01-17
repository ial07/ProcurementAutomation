// TanStack Query Key Factory and Configuration
// Centralized query key management for cache consistency

/**
 * Query Key Factory
 * Provides consistent, type-safe query keys for TanStack Query
 */
export const queryKeys = {
  // Users
  users: {
    all: ["users"] as const,
    lists: () => [...queryKeys.users.all, "list"] as const,
    list: (filters: Record<string, unknown>) =>
      [...queryKeys.users.lists(), filters] as const,
    details: () => [...queryKeys.users.all, "detail"] as const,
    detail: (id: string) => [...queryKeys.users.details(), id] as const,
  },

  // Vendors
  vendors: {
    all: ["vendors"] as const,
    lists: () => [...queryKeys.vendors.all, "list"] as const,
    list: (filters: Record<string, unknown>) =>
      [...queryKeys.vendors.lists(), filters] as const,
    details: () => [...queryKeys.vendors.all, "detail"] as const,
    detail: (id: string) => [...queryKeys.vendors.details(), id] as const,
  },

  // Purchase Requests
  purchaseRequests: {
    all: ["purchase-requests"] as const,
    lists: () => [...queryKeys.purchaseRequests.all, "list"] as const,
    list: (filters: Record<string, unknown>) =>
      [...queryKeys.purchaseRequests.lists(), filters] as const,
    details: () => [...queryKeys.purchaseRequests.all, "detail"] as const,
    detail: (id: string) =>
      [...queryKeys.purchaseRequests.details(), id] as const,
    pending: () => [...queryKeys.purchaseRequests.all, "pending"] as const,
  },

  // Purchase Orders
  purchaseOrders: {
    all: ["purchase-orders"] as const,
    lists: () => [...queryKeys.purchaseOrders.all, "list"] as const,
    list: (filters: Record<string, unknown>) =>
      [...queryKeys.purchaseOrders.lists(), filters] as const,
    details: () => [...queryKeys.purchaseOrders.all, "detail"] as const,
    detail: (id: string) =>
      [...queryKeys.purchaseOrders.details(), id] as const,
  },

  // Invoices
  invoices: {
    all: ["invoices"] as const,
    lists: () => [...queryKeys.invoices.all, "list"] as const,
    list: (filters: Record<string, unknown>) =>
      [...queryKeys.invoices.lists(), filters] as const,
    details: () => [...queryKeys.invoices.all, "detail"] as const,
    detail: (id: string) => [...queryKeys.invoices.details(), id] as const,
    flagged: () => [...queryKeys.invoices.all, "flagged"] as const,
  },

  // Activity Logs
  activityLogs: {
    all: ["activity-logs"] as const,
    lists: () => [...queryKeys.activityLogs.all, "list"] as const,
    list: (filters: Record<string, unknown>) =>
      [...queryKeys.activityLogs.lists(), filters] as const,
    byEntity: (entityType: string, entityId: string) =>
      [...queryKeys.activityLogs.all, "entity", entityType, entityId] as const,
  },

  // Session/Auth
  session: {
    current: ["session", "current"] as const,
  },
} as const;

/**
 * Default stale times for different data types (in milliseconds)
 */
export const staleTimes = {
  session: 5 * 60 * 1000, // 5 minutes
  users: 10 * 60 * 1000, // 10 minutes
  vendors: 15 * 60 * 1000, // 15 minutes
  purchaseRequests: 30 * 1000, // 30 seconds (frequently updated)
  purchaseOrders: 60 * 1000, // 1 minute
  invoices: 60 * 1000, // 1 minute
  activityLogs: 0, // Always fresh
} as const;

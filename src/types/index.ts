// Global TypeScript Types

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// Action Response Types (for Server Actions)
export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

// Common Filter Types
export interface DateRange {
  from: Date;
  to: Date;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

export interface SortParams<T> {
  sortBy?: keyof T;
  sortOrder?: "asc" | "desc";
}

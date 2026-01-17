// Application Constants

export const APP_NAME = "AI Procurement Agent";

// Currency
export const DEFAULT_CURRENCY = "IDR";
export const SUPPORTED_CURRENCIES = ["IDR", "USD", "SGD"] as const;

// Pagination
export const DEFAULT_PAGE_SIZE = 10;
export const MAX_PAGE_SIZE = 100;

// File Upload
export const MAX_FILE_SIZE_MB = 10;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
export const ALLOWED_FILE_TYPES = {
  documents: ["application/pdf", "image/jpeg", "image/png"],
  images: ["image/jpeg", "image/png", "image/webp"],
} as const;

// API
export const API_TIMEOUT_MS = 30000;

// Session
export const SESSION_DURATION_HOURS = 24;

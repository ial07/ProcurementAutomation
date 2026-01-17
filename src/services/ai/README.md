# AI Service Layer

This directory contains AI/LLM integration services.

## Purpose

Isolate all AI interactions from business logic:

- Text classification and categorization
- Price estimation from descriptions
- Invoice data extraction (OCR + parsing)
- Vendor recommendation scoring

## Planned Services

### 1. Text Classification (`classification.ts`)

```typescript
export async function classifyPurchaseRequest(description: string): Promise<{
  category: string;
  confidence: number;
}> {
  // LLM call to classify purchase request
}
```

### 2. Price Estimation (`estimation.ts`)

```typescript
export async function estimatePrice(
  description: string,
  category: string
): Promise<{
  estimatedPrice: number;
  currency: string;
  confidence: number;
}> {
  // LLM call to estimate price based on description
}
```

### 3. Invoice Extraction (`invoice-extraction.ts`)

```typescript
export async function extractInvoiceData(pdfUrl: string): Promise<{
  total: number;
  vendorName: string;
  invoiceDate: Date;
  invoiceNumber: string;
}> {
  // OCR + LLM to extract invoice data
}
```

### 4. Vendor Recommendation (`vendor-recommendation.ts`)

```typescript
export async function recommendVendor(
  request: PurchaseRequest,
  vendors: Vendor[]
): Promise<{
  recommendedVendorId: string;
  score: number;
  reason: string;
}> {
  // AI-powered vendor ranking
}
```

## Error Handling

All AI services must:

1. Implement fallback to manual input on failure
2. Log errors for monitoring
3. Return confidence scores
4. Have configurable timeout limits

## Configuration

Set in environment variables:

```env
OPENAI_API_KEY=your-api-key
AI_MODEL=gpt-4o-mini
AI_TIMEOUT_MS=30000
```

import OpenAI from "openai";

const apiKey = process.env.OPENAI_API_KEY;

// Initialize OpenAI client
// We allow missing key for build time, but it will throw at runtime if called
const openai = apiKey ? new OpenAI({ apiKey }) : null;

export interface AIAnalysisResult {
  category: string;
  estimated_price: number | null;
  currency: string;
  summary: string;
  confidence: number;
}

export interface CIDebugInfo {
  prompt: string;
  response: string;
}

/**
 * Analyzes a purchase request description using OpenAI to extract structured data.
 */
export async function analyzePurchaseRequest(
  description: string
): Promise<{ result: AIAnalysisResult; debug: CIDebugInfo }> {
  if (!openai) {
    throw new Error(
      "OpenAI API key is missing. Please check your environment variables."
    );
  }

  const prompt = `
    You are a Procurement Specialist AI. 
    Analyze the following purchase request description and extract structured data.
    
    Description: "${description}"

    Return a JSON object with the following fields:
    - category: The most appropriate category for this item (e.g., "IT Hardware", "Office Supplies", "Software", "Services").
    - estimated_price: A numeric estimate of the price per unit. If unknown, set to null.
    - currency: The likely currency code (e.g., "IDR", "USD"). Default to "IDR" if context implies Indonesia, otherwise "USD".
    - summary: A concise, professional summary of the request (max 10 words).
    - confidence: A score from 0.0 to 1.0 indicating your confidence in the classification and price.

    Output JSON only. No markdown formatting.
  `;

  try {
    const completion = await openai.chat.completions.create({
      model: process.env.AI_MODEL || "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are a helpful procurement assistant that outputs valid JSON.",
        },
        { role: "user", content: prompt },
      ],
      temperature: 0.2,
    });

    const content = completion.choices[0].message.content?.trim() || "{}";

    // Clean up potential markdown code blocks if the model adds them
    const jsonString = content
      .replace(/^```json/, "")
      .replace(/```$/, "")
      .trim();

    const result = JSON.parse(jsonString) as AIAnalysisResult;

    return {
      result,
      debug: {
        prompt: prompt.trim(),
        response: content,
      },
    };
  } catch (error: any) {
    console.error("AI Analysis Failed:", error);
    throw new Error(`AI Analysis failed: ${error.message}`);
  }
}

// --- Vendor Recommendation ---

export interface VendorInput {
  id: string;
  name: string;
  category: string | null;
  rating: number | null;
  lead_time_days: number | null;
}

export interface VendorRecommendation {
  vendor_id: string;
  vendor_name: string;
  score: number;
  reason: string;
}

export interface VendorRecommendationResult {
  recommendations: VendorRecommendation[];
  model: string;
  debug: CIDebugInfo;
}

/**
 * Uses AI to recommend the best vendor for a purchase request.
 */
export async function recommendVendor(
  prContext: {
    description: string;
    category: string | null;
    estimated_price: number | null;
    currency: string;
  },
  vendors: VendorInput[]
): Promise<VendorRecommendationResult> {
  if (!openai) {
    throw new Error(
      "OpenAI API key is missing. Please check your environment variables."
    );
  }

  if (vendors.length === 0) {
    return {
      recommendations: [],
      model: "none",
      debug: { prompt: "", response: "No vendors available" },
    };
  }

  const vendorListText = vendors
    .map(
      (v) =>
        `- ID: ${v.id}, Name: "${v.name}", Category: "${
          v.category || "General"
        }", Rating: ${v.rating ?? "N/A"}/5, Lead Time: ${
          v.lead_time_days ?? "Unknown"
        } days`
    )
    .join("\n");

  const prompt = `
You are a Procurement Specialist AI. Your task is to rank vendors for a purchase request.

**Purchase Request Context:**
- Description: "${prContext.description}"
- Category: "${prContext.category || "Uncategorized"}"
- Estimated Price: ${prContext.estimated_price ?? "Unknown"} ${
    prContext.currency
  }

**Available Vendors:**
${vendorListText}

**Instructions:**
1. Rank the vendors from best to worst based on:
   - Category match (higher priority)
   - Rating (higher is better)
   - Lead time (lower is better for urgency)
2. Provide a score from 0 to 100 for each vendor.
3. Provide a brief reason (max 15 words) for each ranking.

**Output Format (JSON only, no markdown):**
{
  "recommendations": [
    { "vendor_id": "uuid", "vendor_name": "Name", "score": 95, "reason": "Best category match, highest rating." },
    ...
  ]
}
`;

  try {
    const completion = await openai.chat.completions.create({
      model: process.env.AI_MODEL || "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are a helpful procurement assistant that outputs valid JSON.",
        },
        { role: "user", content: prompt },
      ],
      temperature: 0.3,
    });

    const content = completion.choices[0].message.content?.trim() || "{}";
    const jsonString = content
      .replace(/^```json/, "")
      .replace(/```$/, "")
      .trim();

    const parsed = JSON.parse(jsonString) as {
      recommendations: VendorRecommendation[];
    };

    return {
      recommendations: parsed.recommendations || [],
      model: process.env.AI_MODEL || "gpt-4o-mini",
      debug: {
        prompt: prompt.trim(),
        response: content,
      },
    };
  } catch (error: any) {
    console.error("AI Vendor Recommendation Failed:", error);
    throw new Error(`AI Vendor Recommendation failed: ${error.message}`);
  }
}

// --- Invoice Data Extraction ---

export interface InvoiceExtractionResult {
  vendor_name: string | null;
  total_amount: number | null;
  currency: string;
  invoice_date: string | null; // IPv4 date format or ISO
  invoice_number: string | null;
}

export async function extractInvoiceData(
  invoiceText: string
): Promise<InvoiceExtractionResult> {
  if (!openai) {
    throw new Error(
      "OpenAI API key is missing. Please check your environment variables."
    );
  }

  const prompt = `
    You are an AI specialized in processing invoices. 
    Extract key information from the following invoice text.
    
    Invoice Text:
    "${invoiceText.slice(0, 3000)}" 
    // Truncated to avoid token limits if PDF is huge, usually header/footer contains key info.

    Return a JSON object with the following fields:
    - vendor_name: The name of the vendor issuing the invoice.
    - total_amount: The granular total numerical amount (e.g. 15000000). Extract as number.
    - currency: The currency code (e.g., "IDR", "USD").
    - invoice_date: The date of the invoice in ISO YYYY-MM-DD format.
    - invoice_number: The invoice identifier string.

    If a field is not found, set it to null.
    Output JSON only. No markdown.
  `;

  try {
    const completion = await openai.chat.completions.create({
      model: process.env.AI_MODEL || "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are a helpful assistant that extracts data from invoices to JSON.",
        },
        { role: "user", content: prompt },
      ],
      temperature: 0.1, // Low temp for extraction accuracy
    });

    const content = completion.choices[0].message.content?.trim() || "{}";
    const jsonString = content
      .replace(/^```json/, "")
      .replace(/```$/, "")
      .trim();

    return JSON.parse(jsonString) as InvoiceExtractionResult;
  } catch (error: any) {
    console.error("AI Invoice Extraction Failed:", error);
    throw new Error(`AI Invoice Extraction failed: ${error.message}`);
  }
}

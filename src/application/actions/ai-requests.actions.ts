"use server";

import { analyzePurchaseRequest } from "@/lib/ai/openai";
import { recommendVendor } from "@/lib/ai/openai";
import { PurchaseRequestRepository } from "@/data/repositories/purchase-request.repository";
import { VendorRepository } from "@/data/repositories/vendor.repository";
import { eventService } from "@/application/services/event.service";
import { getSession } from "@/lib/auth/session";
import { revalidatePath } from "next/cache";

const prRepository = new PurchaseRequestRepository();
const vendorRepository = new VendorRepository();

export async function createAIRequest(description: string) {
  const session = await getSession();
  if (!session) {
    throw new Error("Unauthorized");
  }

  // 1. AI Analysis
  const debugInfo = {
    prompt: description,
    response: null as any,
  };

  const aiResult = await analyzePurchaseRequest(description);
  debugInfo.response = aiResult; // Capture for UI debug

  // 2. Create Request in DB
  const newRequest = await prRepository.create({
    requester_id: session.id,
    description: description,
    status: "pending_approval", // For now, could be draft
    estimated_price: aiResult.result.estimated_price || 0,
    currency: aiResult.result.currency || "IDR",
    ai_summary: aiResult.result.summary,
    ai_category: aiResult.result.category,
    created_by: session.id,
    vendor_id: null,
    approved_by: null,
    approved_at: null,
    rejection_reason: null,
    ai_vendor_recommendation: null,
  });

  // 3. Log Event
  await eventService.publishEvent({
    eventName: "PURCHASE_REQUEST_CREATED",
    entityType: "purchase_request",
    entityId: newRequest.id,
    actorId: session.id,
    actorType: "ai", // or user initiated? technically user user, but AI enhanced. Let's say user.
    details: {
      ai_category: aiResult.result.category,
      original_prompt: description,
    },
  });

  revalidatePath("/dashboard/requests");

  return {
    success: true,
    data: newRequest,
    ai_analysis: aiResult.result, // Flatten: return just the result object
    debug_info: debugInfo,
  };
}

export async function getVendorRecommendations(requestId: string) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  const request = await prRepository.findById(requestId);
  if (!request) throw new Error("Request not found");

  // Fetch all vendors to pass to AI
  const allVendors = await vendorRepository.findAll();

  // Map to the input format expected by AI
  const vendorInputs = allVendors.map((v) => ({
    id: v.id,
    name: v.name,
    category: v.category,
    rating: v.rating,
    lead_time_days: null,
  }));

  const result = await recommendVendor(
    {
      description: request.description,
      category: request.ai_category,
      estimated_price: request.estimated_price,
      currency: request.currency,
    },
    vendorInputs
  );

  return {
    recommendations: result.recommendations,
  };
}

"use server";

import { PurchaseOrderRepository } from "@/data/repositories/purchase-order.repository";
import { PurchaseRequestRepository } from "@/data/repositories/purchase-request.repository";
import { eventService } from "@/application/services/event.service";
import { StorageService } from "@/application/services/storage.service";
import { PdfService } from "@/application/services/pdf-generator.service";
import { getSession } from "@/lib/auth/session";
import { revalidatePath } from "next/cache";

const poRepository = new PurchaseOrderRepository();
const prRepository = new PurchaseRequestRepository();
const storageService = new StorageService();
const pdfService = new PdfService();

export async function generatePO(prId: string) {
  const session = await getSession();
  if (!session) {
    throw new Error("Unauthorized");
  }

  // 1. Fetch Request & Vendor Data
  const pr = await prRepository.findByIdWithRelations(prId);
  if (!pr) throw new Error("Purchase request not found");
  if (!pr.vendor_id || !pr.vendor)
    throw new Error("No vendor assigned to this request");
  if (pr.status !== "approved")
    throw new Error("Request must be approved to generate PO");

  // 2. Generate PO Number
  const poNumber = await poRepository.generatePONumber();

  // 3. Prepare PO Data for PDF
  const poData = {
    po_number: poNumber,
    created_at: new Date().toISOString(),
    total_amount: pr.estimated_price || 0,
    currency: pr.currency,
    notes: `Generated from Request #${pr.id.slice(0, 8)}`,
  };

  // 4. Generate PDF
  const pdfBuffer = await pdfService.generatePOPdf(
    poData,
    {
      name: pr.vendor.name,
      email: pr.vendor.email,
      // Pass other fields if available in repository join/entity
      // Assuming basic join only brings name/email/category for now in some repo methods,
      // but findByIdWithRelations in PR repo creates simple objects.
      // Ideally we fetch full vendor details, but MVP uses what's in PR join.
    },
    {
      description: pr.description,
      requester_name: pr.requester?.name || "Requester",
    }
  );

  // 5. Upload PDF to Storage
  const fileName = `${poNumber}.pdf`;
  const filePath = `pos/${fileName}`;
  const pdfUrl = await storageService.uploadFile(filePath, pdfBuffer);

  if (!pdfUrl) throw new Error("Failed to upload PDF");

  // 6. Create PO Record
  const newPO = await poRepository.create({
    po_number: poNumber,
    purchase_request_id: pr.id,
    vendor_id: pr.vendor_id,
    total_amount: pr.estimated_price || 0,
    currency: pr.currency,
    status: "issued", // Auto-issue for MVP
    issued_at: new Date().toISOString(),
    pdf_url: pdfUrl,
    notes: poData.notes,
    created_by: session.id,
  });

  // 7. Log Activity
  await eventService.publishEvent({
    eventName: "PURCHASE_ORDER_GENERATED",
    entityType: "purchase_order",
    entityId: newPO.id,
    actorId: session.id,
    details: {
      po_number: poNumber,
      pdf_url: pdfUrl,
      vendor_name: pr.vendor.name,
    },
  });

  await eventService.publishEvent({
    eventName: "PO_GENERATED",
    entityType: "purchase_request",
    entityId: pr.id,
    actorId: session.id,
    details: { po_id: newPO.id, po_number: poNumber },
  });

  revalidatePath("/dashboard/requests");
  revalidatePath(`/dashboard/requests/${prId}`);
  return newPO;
}

export async function getPurchaseOrder(id: string) {
  const session = await getSession();
  if (!session) return null;
  // TODO: Add findById to PO repo if not exists, for now create it or use existing base method
  // checking repo...
  // Repo extends BaseRepository, so findById exists but might lack relations.
  // We'll trust the repo for now or update it if needed.
  return poRepository.findById(id);
}

export async function getPurchaseOrders(vendorId?: string) {
  const session = await getSession();
  if (!session) return [];

  if (vendorId) {
    return poRepository.findByVendor(vendorId);
  }

  // For now return all POS if no vendor filter (or just own pos in future)
  // Need findAll in repository or use simple find
  // Using direct repo access for MVP quick fix since repo is base repo
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (poRepository as any).client
    .from("purchase_orders")
    .select("*")
    .order("created_at", { ascending: false });
  return data || [];
}

// Temporary stub for createPurchaseOrder if hook needs it, though generatePO is the main way
export async function createPurchaseOrder(data: any) {
  throw new Error("Use generatePO(prId) instead");
}

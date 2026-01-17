"use server";

import { InvoiceRepository } from "@/data/repositories/invoice.repository";
import { PurchaseOrderRepository } from "@/data/repositories/purchase-order.repository";
import { eventService } from "@/application/services/event.service";
import { StorageService } from "@/application/services/storage.service";
import { extractInvoiceData } from "@/lib/ai/openai";
import { getSession } from "@/lib/auth/session";
import { revalidatePath } from "next/cache";
// @ts-ignore
// eslint-disable-next-line @typescript-eslint/no-require-imports
const pdf = require("pdf-parse");

const invoiceRepository = new InvoiceRepository();
const poRepository = new PurchaseOrderRepository();
const storageService = new StorageService();

export async function uploadInvoice(poId: string, formData: FormData) {
  const session = await getSession();
  if (!session) {
    throw new Error("Unauthorized");
  }

  const file = formData.get("invoice") as File;
  if (!file) {
    throw new Error("Invoice file is required");
  }

  // 1. Fetch PO Data for Verification
  const po = await poRepository.findById(poId);
  if (!po) throw new Error("Purchase Order not found");

  // 2. Upload PDF
  const buffer = Buffer.from(await file.arrayBuffer());
  const fileExt = file.name.split(".").pop();
  const fileName = `inv-${po.po_number}-${Date.now()}.${fileExt}`;
  const filePath = `invoices/${fileName}`;
  const pdfUrl = await storageService.uploadFile(filePath, buffer, file.type);

  if (!pdfUrl) throw new Error("Failed to upload invoice");

  // 3. Extract Text from PDF
  let invoiceText = "";
  try {
    const pdfData = await pdf(buffer);
    invoiceText = pdfData.text;
  } catch (error) {
    console.error("PDF Parsing failed:", error);
    // Fallback: Continue without extraction if parsing fails (e.g. image pdf)
    // but ideally we'd fail or warn. For now let's proceed with empty text -> null extraction.
  }

  // 4. AI Extraction
  const aiData = await extractInvoiceData(invoiceText);

  // 5. Verification Logic
  let status: "verified" | "flagged" | "pending" = "pending";
  const validationNotes: string[] = [];

  // Verify Amount (allow small tolerance for float diffs)
  if (aiData.total_amount) {
    const tolerance = 1000; // e.g. 1000 IDR tolerance
    const diff = Math.abs(aiData.total_amount - po.total_amount);

    if (diff <= tolerance) {
      validationNotes.push("✅ Amount matches PO.");
    } else {
      status = "flagged";
      validationNotes.push(
        `❌ Amount Mismatch: Invoice says ${aiData.total_amount}, PO says ${po.total_amount}.`
      );
    }
  } else {
    validationNotes.push("⚠️ Could not extract total amount from invoice.");
    status = "flagged"; // safer to flag if we can't read it
  }

  // Logic: If flagged, stay flagged. If currently pending (no flags yet) and amount matches, set verified.
  if (status !== "flagged" && aiData.total_amount) {
    status = "verified";
  }

  // 6. Create Invoice Record
  const newInvoice = await invoiceRepository.create({
    purchase_order_id: po.id,
    vendor_id: po.vendor_id,
    invoice_number: aiData.invoice_number || "UNKNOWN",
    total_amount: aiData.total_amount || 0, // Default to 0 if unknown, needing manual fix
    currency: aiData.currency || po.currency,
    invoice_date: aiData.invoice_date || new Date().toISOString(),
    pdf_url: pdfUrl,

    ai_extracted_total: aiData.total_amount,
    ai_extracted_vendor: aiData.vendor_name,
    ai_extracted_date: aiData.invoice_date,

    status: status,
    validation_notes: validationNotes.join("\n"),
    due_date: null,
    created_by: session.id,
  });

  // 7. Log Activity
  await eventService.publishEvent({
    eventName: "INVOICE_UPLOADED",
    entityType: "purchase_order",
    entityId: po.id,
    actorId: session.id,
    actorType: "ai", // AI was involved in extraction
    details: {
      invoice_id: newInvoice.id,
      ai_match: status === "verified",
      status: status,
    },
  });

  revalidatePath("/dashboard/orders");
  revalidatePath(`/dashboard/orders/${poId}`);

  return newInvoice;
}

export async function getInvoices(poId: string) {
  const session = await getSession();
  if (!session) return [];
  return invoiceRepository.findByPO(poId);
}

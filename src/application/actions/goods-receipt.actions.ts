"use server";

import { GoodsReceiptRepository } from "@/data/repositories/goods-receipt.repository";
import { PurchaseOrderRepository } from "@/data/repositories/purchase-order.repository";
import { eventService } from "@/application/services/event.service";
import { StorageService } from "@/application/services/storage.service";
import { getSession } from "@/lib/auth/session";
import { revalidatePath } from "next/cache";

const grRepository = new GoodsReceiptRepository();
const poRepository = new PurchaseOrderRepository();
const storageService = new StorageService();

export async function receiveGoods(poId: string, formData: FormData) {
  const session = await getSession();
  if (!session) {
    throw new Error("Unauthorized");
  }

  const file = formData.get("photo") as File;
  const notes = formData.get("notes") as string;
  const receivedQuantity = 1; // MVP assumption: full single-item delivery

  if (!file) {
    throw new Error("Photo proof is required");
  }

  // 1. Upload Photo
  const buffer = await file.arrayBuffer();
  const fileExt = file.name.split(".").pop();
  const fileName = `gr-${poId}-${Date.now()}.${fileExt}`;
  const filePath = `receipts/${fileName}`;

  // Note: StorageService expects ArrayBuffer or Buffer.
  // Need to ensure service handles ArrayBuffer correctly (it does based on previous implementation).
  const photoUrl = await storageService.uploadFile(filePath, buffer, file.type);

  if (!photoUrl) throw new Error("Failed to upload photo proof");

  // 2. Create Goods Receipt
  const newGR = await grRepository.create({
    purchase_order_id: poId,
    received_by: session.id,
    received_at: new Date().toISOString(),
    quantity_received: receivedQuantity,
    photo_url: photoUrl,
    notes: notes || null,
    is_complete: true, // MVP: assume complete delivery
    created_by: session.id,
  });

  // 3. Update PO Status
  // Assuming 'received' is a valid status status, or 'completed' if full?
  // Let's use 'received' as per user request ("Update purchase_orders status to received")
  await poRepository.update(poId, {
    status: "received",
    updated_at: new Date().toISOString(),
  });

  // 4. Log Activity
  await eventService.publishEvent({
    eventName: "GOODS_RECEIVED",
    entityType: "purchase_order",
    entityId: poId,
    actorId: session.id,
    details: { gr_id: newGR.id, photo_url: photoUrl },
  });

  revalidatePath("/dashboard/orders");
  revalidatePath(`/dashboard/orders/${poId}`);

  return newGR;
}

export async function getGoodsReceipts(poId: string) {
  const session = await getSession();
  if (!session) return [];
  return grRepository.findByPO(poId);
}

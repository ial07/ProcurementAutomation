"use server";

import { InvoiceRepository } from "@/data/repositories/invoice.repository";
import { getSession } from "@/lib/auth/session";

const invoiceRepository = new InvoiceRepository();

export async function getAllInvoices() {
  const session = await getSession();
  if (!session) return [];

  // Authorization check could be added here (e.g., only finance/admin)
  // For now, allow all authenticated users to see invoices list

  return invoiceRepository.findAllWithRelations();
}

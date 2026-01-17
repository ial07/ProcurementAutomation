"use server";

import { VendorRepository } from "@/data/repositories/vendor.repository";
import { revalidatePath } from "next/cache";

const repository = new VendorRepository();

export async function getVendors(
  params: Parameters<VendorRepository["findAllWithFilters"]>[0]
) {
  return repository.findAllWithFilters(params);
}

export async function getVendorById(id: string) {
  return repository.findById(id);
}

export async function createVendor(
  data: Parameters<VendorRepository["create"]>[0]
) {
  const result = await repository.create(data);
  revalidatePath("/dashboard/vendors");
  return result;
}

export async function updateVendorRating(id: string, rating: number) {
  const result = await repository.updateRating(id, rating);
  revalidatePath("/dashboard/vendors");
  revalidatePath(`/dashboard/vendors/${id}`);
  return result;
}

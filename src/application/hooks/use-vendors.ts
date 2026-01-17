import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys, staleTimes } from "./use-query-config";
import {
  getVendors,
  getVendorById,
  createVendor,
  updateVendorRating,
} from "@/application/actions/vendors.actions";
import { type VendorRepository } from "@/data/repositories/vendor.repository";

export function useVendors(filters?: {
  category?: string;
  isActive?: boolean;
  search?: string;
}) {
  return useQuery({
    queryKey: queryKeys.vendors.list(filters || {}),
    queryFn: () => getVendors(filters),
    staleTime: staleTimes.vendors,
  });
}

export function useVendor(id: string) {
  return useQuery({
    queryKey: queryKeys.vendors.detail(id),
    queryFn: () => getVendorById(id),
    staleTime: staleTimes.vendors,
    enabled: !!id,
  });
}

export function useCreateVendor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (vendor: Parameters<VendorRepository["create"]>[0]) =>
      createVendor(vendor),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.vendors.lists() });
    },
  });
}

export function useUpdateVendorRating() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, rating }: { id: string; rating: number }) =>
      updateVendorRating(id, rating),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.vendors.detail(data.id),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.vendors.lists() });
    },
  });
}

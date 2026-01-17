import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys, staleTimes } from "./use-query-config";
import {
  getPurchaseOrders,
  getPurchaseOrder, // Fixed name
  createPurchaseOrder,
} from "@/application/actions/purchase-orders.actions";
import { type PurchaseOrderRepository } from "@/data/repositories/purchase-order.repository";

export function usePurchaseOrders(vendorId?: string) {
  return useQuery({
    queryKey: queryKeys.purchaseOrders.list(vendorId ? { vendorId } : {}),
    queryFn: () => getPurchaseOrders(vendorId),
    staleTime: staleTimes.purchaseOrders,
  });
}

export function usePurchaseOrder(id: string) {
  return useQuery({
    queryKey: [queryKeys.purchaseOrders, id],
    queryFn: () => getPurchaseOrder(id),
    enabled: !!id,
    staleTime: staleTimes.purchaseOrders,
  });
}

export function useCreatePurchaseOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (
      data: Parameters<PurchaseOrderRepository["create"]>[0]
    ) => {
      // Server action handles PO number generation
      return createPurchaseOrder(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.purchaseOrders.lists(),
      });
    },
  });
}

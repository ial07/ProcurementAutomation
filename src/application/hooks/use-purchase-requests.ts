import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys, staleTimes } from "./use-query-config";
import {
  getMyPurchaseRequests,
  getPurchaseRequestById,
  createPurchaseRequest,
  updatePurchaseRequestStatus,
} from "@/application/actions/purchase-requests.actions";
import {
  type PRStatus,
  PurchaseRequestRepository,
} from "@/data/repositories/purchase-request.repository";
import { useSession } from "./use-session";

export function useMyPurchaseRequests() {
  const { user: session } = useSession();
  const userId = session?.id;

  return useQuery({
    queryKey: queryKeys.purchaseRequests.list({ requesterId: userId }),
    queryFn: () =>
      userId ? getMyPurchaseRequests(userId) : Promise.resolve([]),
    enabled: !!userId,
    staleTime: staleTimes.purchaseRequests,
  });
}

export function usePurchaseRequest(id: string) {
  return useQuery({
    queryKey: queryKeys.purchaseRequests.detail(id),
    queryFn: () => getPurchaseRequestById(id),
    enabled: !!id,
    staleTime: staleTimes.purchaseRequests,
  });
}

export function useCreatePurchaseRequest() {
  const queryClient = useQueryClient();
  const { user: session } = useSession();

  return useMutation({
    mutationFn: (data: Parameters<PurchaseRequestRepository["create"]>[0]) => {
      // Ensure created_by is set to current user if not provided (though typically it should be provided by caller or API logic)
      const payload = {
        ...data,
        created_by: session?.id || data.requester_id, // Fallback
      };
      return createPurchaseRequest(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.purchaseRequests.lists(),
      });
    },
  });
}

export function useUpdatePRStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      status,
      extra,
    }: {
      id: string;
      status: PRStatus;
      extra?: {
        approved_by?: string;
        approved_at?: string;
        rejection_reason?: string;
      };
    }) => updatePurchaseRequestStatus(id, status, extra),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.purchaseRequests.detail(data.id),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.purchaseRequests.lists(),
      });
    },
  });
}

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys, staleTimes } from "./use-query-config";
import {
  getPendingApprovals,
  approveRequest,
  rejectRequest,
} from "@/application/actions/approvals.actions";
import { useSession } from "./use-session";

export function usePendingApprovals() {
  const { user: session } = useSession(); // Assuming approver is logged in
  const userId = session?.id;

  return useQuery({
    queryKey: ["approvals", "pending", userId], // Custom key as it wasn't in main config yet, or reuse generic
    queryFn: () => (userId ? getPendingApprovals(userId) : Promise.resolve([])),
    enabled: !!userId,
    // Provide fallback data or handle empty
  });
}

export function useApproveRequest() {
  const queryClient = useQueryClient();
  const { user: session } = useSession();

  return useMutation({
    mutationFn: async ({
      approvalId,
      prId,
      comment,
    }: {
      approvalId: string;
      prId: string;
      comment?: string;
    }) => {
      if (!session?.id) throw new Error("Not authenticated");

      // Pass approverId from session
      return approveRequest({
        approvalId,
        prId,
        comment,
        approverId: session.id,
      });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["approvals"] });
      queryClient.invalidateQueries({
        queryKey: queryKeys.purchaseRequests.detail(variables.prId),
      });
    },
  });
}

export function useRejectRequest() {
  const queryClient = useQueryClient();
  const { user: session } = useSession();

  return useMutation({
    mutationFn: async ({
      approvalId,
      prId,
      comment,
    }: {
      approvalId: string;
      prId: string;
      comment: string;
    }) => {
      if (!session?.id) throw new Error("Not authenticated");
      return rejectRequest({
        approvalId,
        prId,
        comment,
        rejectorId: session.id,
      });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["approvals"] });
      queryClient.invalidateQueries({
        queryKey: queryKeys.purchaseRequests.detail(variables.prId),
      });
    },
  });
}

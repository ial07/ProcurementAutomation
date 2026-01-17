"use client";

import {
  useApproveRequest,
  useRejectRequest,
} from "@/application/hooks/use-approvals";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useState } from "react";
import { Check, X } from "lucide-react";

interface ApprovalActionProps {
  requestId: string;
  approvalId: string; // The ID of the approval record itself
  onComplete?: () => void;
}

export function ApprovalAction({
  requestId,
  approvalId,
  onComplete,
}: ApprovalActionProps) {
  const [open, setOpen] = useState(false);
  const [actionType, setActionType] = useState<"approve" | "reject" | null>(
    null
  );
  const [comment, setComment] = useState("");

  const { mutate: approve, isPending: isApproving } = useApproveRequest();
  const { mutate: reject, isPending: isRejecting } = useRejectRequest();

  const handleAction = () => {
    if (!actionType) return;

    if (actionType === "approve") {
      approve(
        { prId: requestId, approvalId, comment },
        {
          onSuccess: () => {
            toast.success("Request approved");
            setOpen(false);
            onComplete?.();
          },
          onError: () => toast.error("Failed to approve request"),
        }
      );
    } else {
      if (!comment) {
        toast.error("Please provide a rejection reason");
        return;
      }
      reject(
        { prId: requestId, approvalId, comment },
        {
          onSuccess: () => {
            toast.success("Request rejected");
            setOpen(false);
            onComplete?.();
          },
          onError: () => toast.error("Failed to reject request"),
        }
      );
    }
  };

  const isLoading = isApproving || isRejecting;

  return (
    <div className="flex gap-2 justify-end">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            size="sm"
            className="bg-green-600 hover:bg-green-700 text-white"
            onClick={() => {
              setActionType("approve");
              setComment("");
            }}
          >
            <Check className="w-4 h-4 mr-1" /> Approve
          </Button>
        </DialogTrigger>
        <DialogTrigger asChild>
          <Button
            size="sm"
            variant="destructive"
            onClick={() => {
              setActionType("reject");
              setComment("");
            }}
          >
            <X className="w-4 h-4 mr-1" /> Reject
          </Button>
        </DialogTrigger>

        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {actionType === "approve" ? "Approve Request" : "Reject Request"}
            </DialogTitle>
            <DialogDescription>
              {actionType === "approve"
                ? "Are you sure you want to approve this purchase request? You can seek additional comments below."
                : "Please provide a reason for rejecting this request."}
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            <Textarea
              placeholder={
                actionType === "approve"
                  ? "Optional comments..."
                  : "Reason for rejection (required)..."
              }
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>

          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setOpen(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              className={
                actionType === "approve"
                  ? "bg-green-600 hover:bg-green-700 text-white"
                  : "bg-red-600 hover:bg-red-700 text-white"
              }
              onClick={handleAction}
              disabled={isLoading}
            >
              {isLoading
                ? "Processing..."
                : actionType === "approve"
                ? "Confirm Approval"
                : "Confirm Rejection"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

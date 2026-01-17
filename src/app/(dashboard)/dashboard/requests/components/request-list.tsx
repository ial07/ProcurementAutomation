"use client";

import { useMyPurchaseRequests } from "@/application/hooks/use-purchase-requests";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import {
  AlertCircle,
  Clock,
  CheckCircle,
  XCircle,
  FileText,
} from "lucide-react";

export function RequestList() {
  const { data: requests, isLoading, error } = useMyPurchaseRequests();

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return (
          <Badge variant="success">
            <CheckCircle className="w-3 h-3 mr-1" /> Approved
          </Badge>
        );
      case "rejected":
        return (
          <Badge variant="destructive">
            <XCircle className="w-3 h-3 mr-1" /> Rejected
          </Badge>
        );
      case "pending_approval":
        return (
          <Badge variant="warning">
            <Clock className="w-3 h-3 mr-1" /> Pending
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary">
            <FileText className="w-3 h-3 mr-1" /> Draft
          </Badge>
        );
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        Loading specific requests...
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8 text-red-500 flex items-center justify-center gap-2">
        <AlertCircle className="h-4 w-4" />
        Failed to load requests
      </div>
    );
  }

  if (!requests || requests.length === 0) {
    return (
      <div className="text-center py-12 border-2 border-dashed rounded-lg border-slate-200 dark:border-slate-800">
        <h3 className="text-lg font-medium">No requests yet</h3>
        <p className="text-muted-foreground">
          Create your first purchase request to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-md border border-slate-200 dark:border-slate-800">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[40%]">Description</TableHead>
            <TableHead>Estimated Cost</TableHead>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {requests.map((request) => (
            <TableRow key={request.id}>
              <TableCell className="font-medium">
                <div
                  className="truncate max-w-[300px]"
                  title={request.description}
                >
                  {request.description}
                </div>
                {request.ai_category && (
                  <div className="text-xs text-muted-foreground mt-1">
                    AI Category: {request.ai_category}
                  </div>
                )}
              </TableCell>
              <TableCell>
                {request.estimated_price
                  ? formatCurrency(request.estimated_price, request.currency)
                  : "N/A"}
              </TableCell>
              <TableCell>
                {new Date(request.created_at).toLocaleDateString()}
              </TableCell>
              <TableCell className="text-right">
                {getStatusBadge(request.status)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

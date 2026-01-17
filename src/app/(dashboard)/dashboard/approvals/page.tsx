"use client";

import { usePendingApprovals } from "@/application/hooks/use-approvals";
import { ApprovalAction } from "./components/approval-action";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { AlertCircle, Clock } from "lucide-react";

export default function ApprovalsPage() {
  const { data: approvals, isLoading, error } = usePendingApprovals();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">
          AI-Routed Approvals
        </h2>
        <p className="text-muted-foreground">
          AI has analyzed and routed these requests to you based on amount and
          risk.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Approval Queue</CardTitle>
          <CardDescription>
            AI pre-analyzed requests awaiting your decision.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Requester</TableHead>
                <TableHead className="w-[40%]">Description</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">
                    Loading approvals...
                  </TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-8 text-red-500"
                  >
                    <div className="flex items-center justify-center gap-2">
                      <AlertCircle className="w-4 h-4" /> Failed to load
                      approvals
                    </div>
                  </TableCell>
                </TableRow>
              ) : !approvals || approvals.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-12 text-muted-foreground"
                  >
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Clock className="w-8 h-8 opacity-20" />
                      <p>AI has not routed any requests to you yet.</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                approvals.map((approval) => (
                  <TableRow key={approval.id}>
                    <TableCell className="font-medium">
                      {(approval as any).purchase_request?.requester?.name ||
                        "Unknown"}
                    </TableCell>
                    <TableCell>
                      <div
                        className="truncate max-w-[300px]"
                        title={(approval as any).purchase_request?.description}
                      >
                        {(approval as any).purchase_request?.description ||
                          "No description"}
                      </div>
                    </TableCell>
                    <TableCell>
                      {(approval as any).purchase_request?.estimated_price !=
                      null
                        ? formatCurrency(
                            (approval as any).purchase_request.estimated_price,
                            (approval as any).purchase_request.currency
                          )
                        : "N/A"}
                    </TableCell>
                    <TableCell>
                      {new Date(approval.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <ApprovalAction
                        approvalId={approval.id}
                        requestId={approval.purchase_request_id}
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

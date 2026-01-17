"use client";

import { usePurchaseRequest } from "@/application/hooks/use-purchase-requests";
import { useActivityLogs } from "@/application/hooks/use-activity-logs";
import { assignVendor } from "@/application/actions/purchase-requests.actions";
import { getVendorRecommendations } from "@/application/actions/ai-requests.actions";
import { useParams, useRouter } from "next/navigation";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Calendar,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Sparkles,
  Users,
  Award,
  Truck,
  FileDown,
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { useState } from "react";
import { toast } from "sonner";

interface VendorRecommendation {
  vendor_id: string;
  vendor_name: string;
  score: number;
  reason: string;
}

export default function RequestDetailsPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();

  const {
    data: request,
    isLoading: isLoadingRequest,
    refetch,
  } = usePurchaseRequest(id);
  const { data: logs, isLoading: isLoadingLogs } = useActivityLogs(
    "purchase_request",
    id
  );

  // Vendor Recommendation State
  const [recommendations, setRecommendations] = useState<
    VendorRecommendation[]
  >([]);
  const [isLoadingRecs, setIsLoadingRecs] = useState(false);
  const [selectedVendorId, setSelectedVendorId] = useState<string | null>(null);
  const [isAssigning, setIsAssigning] = useState(false);

  const fetchRecommendations = async () => {
    setIsLoadingRecs(true);
    try {
      const data = await getVendorRecommendations(id);
      setRecommendations(data.recommendations || []);
      if (data.recommendations?.length > 0) {
        setSelectedVendorId(data.recommendations[0].vendor_id);
      }
      toast.success("AI recommendations loaded!");
    } catch (error: any) {
      toast.error(error.message || "Failed to get recommendations");
    } finally {
      setIsLoadingRecs(false);
    }
  };

  const handleAssignVendor = async () => {
    if (!selectedVendorId) {
      toast.error("Please select a vendor");
      return;
    }
    setIsAssigning(true);
    try {
      await assignVendor(id, selectedVendorId, { recommendations });
      toast.success("Vendor assigned successfully!");
      refetch();
    } catch (error: any) {
      toast.error(error.message || "Failed to assign vendor");
    } finally {
      setIsAssigning(false);
    }
  };

  if (isLoadingRequest) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto p-4">
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-[200px] w-full" />
        <Skeleton className="h-[300px] w-full" />
      </div>
    );
  }

  if (!request) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] gap-4">
        <h2 className="text-xl font-semibold">Request not found</h2>
        <Link href="/dashboard/requests">
          <Button>Go Back</Button>
        </Link>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "success";
      case "rejected":
        return "destructive";
      case "pending_approval":
        return "warning";
      default:
        return "secondary";
    }
  };

  const selectedRec = recommendations.find(
    (r) => r.vendor_id === selectedVendorId
  );

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/requests">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-3">
            Request #{request.id.slice(0, 8)}
            <Badge variant={getStatusColor(request.status)}>
              {request.status.replace("_", " ").toUpperCase()}
            </Badge>
          </h1>
          <p className="text-muted-foreground text-sm flex items-center gap-2 mt-1">
            <Calendar className="w-3 h-3" />
            Created on {format(new Date(request.created_at), "PPP p")}
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Main Details */}
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Request Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold text-sm text-foreground/70 mb-1">
                  Description
                </h3>
                <p className="whitespace-pre-wrap text-sm leading-relaxed border-l-2 pl-4 py-1 border-muted">
                  {request.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4">
                <div>
                  <h3 className="font-semibold text-sm text-foreground/70 mb-1">
                    Category (AI)
                  </h3>
                  <div className="text-sm font-medium">
                    {request.ai_category || "Uncategorized"}
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-foreground/70 mb-1">
                    Estimated Cost
                  </h3>
                  <div className="text-lg font-bold text-primary">
                    {formatCurrency(
                      request.estimated_price || 0,
                      request.currency
                    )}
                  </div>
                </div>
              </div>

              {request.ai_summary && (
                <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-md border border-slate-100 dark:border-slate-800">
                  <h3 className="font-semibold text-xs text-foreground/70 mb-1 flex items-center gap-1">
                    <FileText className="w-3 h-3" /> AI Summary
                  </h3>
                  <p className="text-sm italic text-muted-foreground">
                    {request.ai_summary}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Vendor Recommendation Card - Only for approved requests */}
          {request.status === "approved" && (
            <Card className="border-purple-200 dark:border-purple-900">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Users className="w-4 h-4 text-purple-500" />
                  Vendor Selection
                </CardTitle>
                <CardDescription>
                  {request.vendor_id
                    ? "Vendor has been assigned to this request."
                    : "Use AI to find the best vendor for this request."}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {request.vendor_id ? (
                  <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg border border-purple-100 dark:border-purple-800">
                    <div className="flex items-center gap-2 text-purple-700 dark:text-purple-300 font-semibold mb-2">
                      <Truck className="w-4 h-4" /> Assigned Vendor
                    </div>
                    <div className="text-lg font-bold">
                      {request.vendor?.name || request.vendor_id.slice(0, 8)}
                    </div>
                  </div>
                ) : (
                  <>
                    {recommendations.length === 0 ? (
                      <Button
                        onClick={fetchRecommendations}
                        disabled={isLoadingRecs}
                        className="w-full"
                      >
                        {isLoadingRecs ? (
                          <>
                            <Sparkles className="mr-2 h-4 w-4 animate-spin" />
                            Getting AI Recommendations...
                          </>
                        ) : (
                          <>
                            <Sparkles className="mr-2 h-4 w-4" />
                            Get AI Vendor Recommendations
                          </>
                        )}
                      </Button>
                    ) : (
                      <>
                        <div className="space-y-2">
                          {recommendations.map((rec, idx) => (
                            <div
                              key={rec.vendor_id}
                              className={`p-3 rounded-lg border cursor-pointer transition-all ${
                                selectedVendorId === rec.vendor_id
                                  ? "border-purple-500 bg-purple-50 dark:bg-purple-900/30"
                                  : "border-muted hover:border-purple-300"
                              }`}
                              onClick={() => setSelectedVendorId(rec.vendor_id)}
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  {idx === 0 && (
                                    <Award className="w-4 h-4 text-yellow-500" />
                                  )}
                                  <span className="font-semibold">
                                    {rec.vendor_name}
                                  </span>
                                </div>
                                <Badge
                                  variant={
                                    rec.score >= 80 ? "success" : "secondary"
                                  }
                                >
                                  Score: {rec.score}
                                </Badge>
                              </div>
                              <p className="text-xs text-muted-foreground mt-1">
                                {rec.reason}
                              </p>
                            </div>
                          ))}
                        </div>

                        <div className="pt-4 border-t space-y-3">
                          <div>
                            <label className="text-sm font-medium mb-2 block">
                              Override Selection (Optional)
                            </label>
                            <Select
                              value={selectedVendorId || undefined}
                              onValueChange={setSelectedVendorId}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select a vendor" />
                              </SelectTrigger>
                              <SelectContent>
                                {recommendations.map((rec) => (
                                  <SelectItem
                                    key={rec.vendor_id}
                                    value={rec.vendor_id}
                                  >
                                    {rec.vendor_name} (Score: {rec.score})
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <Button
                            onClick={handleAssignVendor}
                            disabled={isAssigning || !selectedVendorId}
                            className="w-full"
                          >
                            {isAssigning
                              ? "Assigning..."
                              : "Confirm Vendor Selection"}
                          </Button>
                        </div>
                      </>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {/* Activity Logs */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Activity History
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingLogs ? (
                <div className="space-y-3">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ) : logs && logs.length > 0 ? (
                <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-linear-to-b before:from-transparent before:via-slate-300 before:to-transparent">
                  {logs.map((log: any, index: number) => (
                    <div
                      key={log.id}
                      className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active"
                    >
                      {/* Icon Config */}
                      <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-slate-50 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 dark:bg-slate-900 dark:border-slate-800">
                        {log.action === "CREATED" && (
                          <FileText className="w-4 h-4 text-slate-500" />
                        )}
                        {log.action.includes("APPROVED") && (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        )}
                        {log.action === "REJECTED" && (
                          <XCircle className="w-4 h-4 text-red-500" />
                        )}
                        {log.action === "PENDING_APPROVAL" && (
                          <AlertCircle className="w-4 h-4 text-orange-500" />
                        )}
                        {log.action === "PO_GENERATED" && (
                          <FileDown className="w-4 h-4 text-blue-500" />
                        )}
                      </div>
                      {/* Card */}
                      <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded border bg-card shadow-sm">
                        <div className="flex items-center justify-between mb-1">
                          <div className="font-bold text-sm text-foreground">
                            {log.action.replace("_", " ")}
                          </div>
                          <time className="font-mono text-xs text-muted-foreground">
                            {format(new Date(log.created_at), "MMM d, p")}
                          </time>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          by{" "}
                          <span className="font-medium text-foreground">
                            {log.actor?.name || log.created_by}
                          </span>
                        </div>
                        {log.details && (
                          <div className="mt-2 text-xs bg-slate-100 dark:bg-slate-900 p-2 rounded overflow-hidden">
                            {JSON.stringify(log.details, null, 2)}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4 text-muted-foreground text-sm">
                  No activity recorded
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Status Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Requester</span>
                <span className="font-medium text-right truncate max-w-[150px]">
                  {request.requester?.name || request.requester_id}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Department</span>
                <span className="font-medium">IT (Default)</span>
              </div>

              {request.status === "approved" && (
                <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded text-sm border border-green-100 dark:border-green-900">
                  <div className="font-semibold text-green-700 dark:text-green-400 mb-1">
                    Approved By
                  </div>
                  <div>{request.approved_by || "System"}</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {request.approved_at &&
                      format(new Date(request.approved_at), "PPP")}
                  </div>
                </div>
              )}

              {request.status === "rejected" && (
                <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded text-sm border border-red-100 dark:border-red-900">
                  <div className="font-semibold text-red-700 dark:text-red-400 mb-1">
                    Rejection Reason
                  </div>
                  <div className="italic">"{request.rejection_reason}"</div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

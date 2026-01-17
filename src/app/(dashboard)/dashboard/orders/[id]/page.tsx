"use client";

import { usePurchaseOrder } from "@/application/hooks/use-purchase-orders";
import {
  receiveGoods,
  getGoodsReceipts,
} from "@/application/actions/goods-receipt.actions";
import {
  uploadInvoice,
  getInvoices,
} from "@/application/actions/invoice.actions";
import { useParams, useRouter } from "next/navigation";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft,
  Calendar,
  FileText,
  Download,
  Building,
  CreditCard,
  Truck,
  FileBadge,
  PackageCheck,
  UploadCloud,
  ImageIcon,
  CheckCircle,
  AlertTriangle,
  Receipt,
  ScanLine,
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { useState } from "react";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";

export default function OrderDetailsPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();

  const { data: order, isLoading, refetch } = usePurchaseOrder(id);

  // Goods Receipt Query
  const { data: receipts, refetch: refetchReceipts } = useQuery({
    queryKey: ["goods_receipts", id],
    queryFn: () => getGoodsReceipts(id),
    enabled: !!id,
  });

  // Invoice Query
  const { data: invoices, refetch: refetchInvoices } = useQuery({
    queryKey: ["invoices", id],
    queryFn: () => getInvoices(id),
    enabled: !!id,
  });

  // State for Receive Goods Dialog
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checklist, setChecklist] = useState({
    matchesDescription: false,
    goodCondition: false,
  });
  const [photo, setPhoto] = useState<File | null>(null);
  const [notes, setNotes] = useState("");

  // State for Invoice Upload Dialog
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
  const [isUploadingInvoice, setIsUploadingInvoice] = useState(false);
  const [invoiceFile, setInvoiceFile] = useState<File | null>(null);

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-4xl mx-auto p-4">
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-[200px] w-full" />
        <Skeleton className="h-[300px] w-full" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] gap-4">
        <h2 className="text-xl font-semibold">Order not found</h2>
        <Link href="/dashboard/orders">
          <Button>Go Back</Button>
        </Link>
      </div>
    );
  }

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "issued":
      case "sent":
        return "success";
      case "draft":
        return "secondary";
      case "cancelled":
        return "destructive";
      case "received":
        return "default"; // or specific color
      default:
        return "outline";
    }
  };

  const handleDownloadPdf = () => {
    if (order.pdf_url) {
      window.open(order.pdf_url, "_blank");
    }
  };

  const handleSubmitReceipt = async () => {
    if (!checklist.matchesDescription || !checklist.goodCondition) {
      toast.error("Please complete the checklist");
      return;
    }
    if (!photo) {
      toast.error("Photo proof is required");
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("photo", photo);
      formData.append("notes", notes);

      await receiveGoods(id, formData);
      toast.success("Goods received successfully!");
      setIsOpen(false);
      refetch();
      refetchReceipts();
    } catch (error: any) {
      toast.error(error.message || "Failed to submit receipt");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUploadInvoice = async () => {
    if (!invoiceFile) {
      toast.error("Please select an invoice PDF");
      return;
    }

    setIsUploadingInvoice(true);
    // toast loading is nice here as AI processing takes time
    const toastId = toast.loading("Processing invoice with AI...");

    try {
      const formData = new FormData();
      formData.append("invoice", invoiceFile);

      await uploadInvoice(id, formData);

      toast.dismiss(toastId);
      toast.success("Invoice processed successfully!");
      setIsInvoiceOpen(false);
      refetchInvoices();
    } catch (error: any) {
      toast.dismiss(toastId);
      toast.error(error.message || "Invoice upload failed");
    } finally {
      setIsUploadingInvoice(false);
    }
  };

  const canReceive = order.status === "issued" || order.status === "sent";
  // Allow invoice upload if sent/issued/received.
  const canUploadInvoice = ["issued", "sent", "received"].includes(
    order.status
  );

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/orders">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-3">
              Purchase Order #{order.po_number}
              <Badge variant={getStatusVariant(order.status)}>
                {order.status.toUpperCase()}
              </Badge>
            </h1>
            <p className="text-muted-foreground text-sm flex items-center gap-2 mt-1">
              <Calendar className="w-3 h-3" />
              Issued on {format(new Date(order.created_at), "PPP p")}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {/* Upload Invoice Button */}
          {canUploadInvoice && (
            <Dialog open={isInvoiceOpen} onOpenChange={setIsInvoiceOpen}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Receipt className="mr-2 h-4 w-4" />
                  Upload Invoice
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Upload Invoice</DialogTitle>
                  <DialogDescription>
                    Upload the vendor invoice (PDF). AI will extract data and
                    verify it against the PO.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="invoice-file">Invoice PDF</Label>
                    <Input
                      id="invoice-file"
                      type="file"
                      accept="application/pdf"
                      onChange={(e) =>
                        setInvoiceFile(e.target.files?.[0] || null)
                      }
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="ghost"
                    onClick={() => setIsInvoiceOpen(false)}
                    disabled={isUploadingInvoice}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleUploadInvoice}
                    disabled={isUploadingInvoice}
                  >
                    {isUploadingInvoice ? (
                      <>
                        <ScanLine className="mr-2 h-4 w-4 animate-pulse" />{" "}
                        Processing...
                      </>
                    ) : (
                      "Upload & Analyze"
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}

          {/* Receive Goods Button */}
          {canReceive && (
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button>
                  <PackageCheck className="mr-2 h-4 w-4" />
                  Mark as Received
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Confirm Goods Receipt</DialogTitle>
                  <DialogDescription>
                    Verify the received items against the order description and
                    upload proof.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-3">
                    <Label>Verification Checklist</Label>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="check1"
                        checked={checklist.matchesDescription}
                        onCheckedChange={(c) =>
                          setChecklist((prev) => ({
                            ...prev,
                            matchesDescription: c as boolean,
                          }))
                        }
                      />
                      <label
                        htmlFor="check1"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Items match PO description
                      </label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="check2"
                        checked={checklist.goodCondition}
                        onCheckedChange={(c) =>
                          setChecklist((prev) => ({
                            ...prev,
                            goodCondition: c as boolean,
                          }))
                        }
                      />
                      <label
                        htmlFor="check2"
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        Items in good condition
                      </label>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="photo">Photo Proof (Required)</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        id="photo"
                        type="file"
                        accept="image/*"
                        onChange={(e) => setPhoto(e.target.files?.[0] || null)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes</Label>
                    <Textarea
                      id="notes"
                      placeholder="Any comments on the delivery..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setIsOpen(false)}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleSubmitReceipt} disabled={isSubmitting}>
                    {isSubmitting ? "Submitting..." : "Confirm Receipt"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}

          {order.pdf_url && (
            <Button onClick={handleDownloadPdf} variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Download PDF
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Main Details */}
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 rounded-lg border">
                <div className="flex items-center gap-3">
                  <CreditCard className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <div className="text-sm font-medium text-muted-foreground">
                      Total Amount
                    </div>
                    <div className="text-2xl font-bold">
                      {formatCurrency(order.total_amount, order.currency)}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-sm text-foreground/70 mb-2">
                  Notes
                </h3>
                <p className="text-sm border-l-2 pl-4 py-1 border-muted">
                  {order.notes || "No notes provided."}
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-sm text-foreground/70 mb-2">
                  Linked Documents
                </h3>
                <div className="grid gap-2">
                  {order.pdf_url ? (
                    <div
                      className="flex items-center justify-between p-3 border rounded-md hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors cursor-pointer"
                      onClick={handleDownloadPdf}
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-red-100 text-red-600 rounded">
                          <FileBadge className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-medium text-sm">
                            Official Purchase Order PDF
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Click to download
                          </div>
                        </div>
                      </div>
                      <Download className="w-4 h-4 text-muted-foreground" />
                    </div>
                  ) : (
                    <div className="text-sm text-muted-foreground italic">
                      No documents attached.
                    </div>
                  )}
                </div>
              </div>

              <div className="text-xs text-muted-foreground pt-4 border-t">
                Request ID:{" "}
                <Link
                  href={`/dashboard/requests/${order.purchase_request_id}`}
                  className="underline hover:text-primary"
                >
                  {order.purchase_request_id}
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Invoice Section */}
          {invoices && invoices.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Receipt className="w-5 h-5 text-blue-600" />
                  Invoices
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {invoices.map((inv: any) => (
                  <div
                    key={inv.id}
                    className="p-4 border rounded-lg bg-slate-50 dark:bg-slate-900/50"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <Badge
                        variant={
                          inv.status === "verified"
                            ? "success"
                            : inv.status === "flagged"
                            ? "destructive"
                            : "secondary"
                        }
                      >
                        {inv.status.toUpperCase()}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {inv.invoice_number}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                      <div>
                        <div className="text-xs text-muted-foreground">
                          Date
                        </div>
                        <div className="font-medium">
                          {format(new Date(inv.invoice_date), "PP")}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs text-muted-foreground">
                          Amount
                        </div>
                        <div className="font-medium">
                          {formatCurrency(inv.total_amount, inv.currency)}
                        </div>
                      </div>
                    </div>

                    {inv.validation_notes && (
                      <div
                        className={`text-xs p-2 rounded mb-3 border ${
                          inv.status === "verified"
                            ? "bg-green-50 border-green-200 text-green-700"
                            : "bg-red-50 border-red-200 text-red-700"
                        }`}
                      >
                        <span className="font-bold block mb-1">
                          AI Verification:
                        </span>
                        <pre className="whitespace-pre-wrap font-sans">
                          {inv.validation_notes}
                        </pre>
                      </div>
                    )}

                    {inv.pdf_url && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full text-xs h-8"
                        onClick={() => window.open(inv.pdf_url, "_blank")}
                      >
                        <Download className="w-3 h-3 mr-2" /> Download Invoice
                      </Button>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Receipt Info Section */}
          {receipts && receipts.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PackageCheck className="w-5 h-5 text-green-600" />
                  Goods Receipt
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {receipts.map((gr: any, idx: number) => (
                  <div
                    key={gr.id}
                    className="p-4 border rounded-lg bg-green-50/50 dark:bg-green-900/10 border-green-100 dark:border-green-900"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <Badge
                        variant="outline"
                        className="border-green-200 text-green-700 bg-green-50"
                      >
                        Receipt #{idx + 1}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(gr.received_at), "PPP p")}
                      </span>
                    </div>

                    {gr.notes && (
                      <div className="text-sm mb-3">
                        <span className="font-semibold text-xs text-muted-foreground uppercase tracking-wider block mb-1">
                          Notes
                        </span>
                        {gr.notes}
                      </div>
                    )}

                    {gr.photo_url && (
                      <div>
                        <span className="font-semibold text-xs text-muted-foreground uppercase tracking-wider block mb-1">
                          Proof of Delivery
                        </span>
                        <a
                          href={gr.photo_url}
                          target="_blank"
                          rel="noreferrer"
                          className="block relative w-full h-48 rounded-md overflow-hidden bg-slate-100 border hover:opacity-90 transition-opacity"
                        >
                          {/* Using simple img for now, could use Next Image if domain allowlisted */}
                          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground z-0">
                            <ImageIcon className="w-8 h-8" />
                          </div>
                          <img
                            src={gr.photo_url}
                            alt="Proof"
                            className="absolute inset-0 w-full h-full object-cover z-10"
                          />
                        </a>
                      </div>
                    )}

                    <div className="mt-3 pt-3 border-t border-green-200/50 text-xs text-green-800 dark:text-green-400 flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      Received by {gr?.receiver?.name || gr.received_by}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Building className="w-4 h-4" /> Vendor Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Name</div>
                <div className="font-medium text-lg">
                  {(order as any).vendor?.name || "Unknown"}
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">Email</div>
                <div className="text-sm">
                  {(order as any).vendor?.email || "-"}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Truck className="w-4 h-4" /> Vendor Performance (Live)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Placeholder for future live tracking */}
              <div className="text-sm text-muted-foreground">
                Performance metrics will appear here after order completion.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

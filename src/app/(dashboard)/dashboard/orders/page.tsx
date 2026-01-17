"use client";

import { usePurchaseOrders } from "@/application/hooks/use-purchase-orders";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { AlertCircle, FileText, Download, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PurchaseOrdersPage() {
  const { data: orders, isLoading, error } = usePurchaseOrders();

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "issued":
      case "sent":
        return <Badge variant="success">Issued</Badge>;
      case "draft":
        return <Badge variant="secondary">Draft</Badge>;
      case "completed":
        return (
          <Badge variant="default" className="bg-blue-600">
            Completed
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Purchase Orders</h2>
        <p className="text-muted-foreground">
          View and manage generated purchase orders.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Purchase Orders</CardTitle>
          <CardDescription>Official orders issued to vendors.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>PO Number</TableHead>
                <TableHead>Vendor</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Date Issued</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8">
                    Loading orders...
                  </TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center py-8 text-red-500"
                  >
                    <div className="flex items-center justify-center gap-2">
                      <AlertCircle className="w-4 h-4" /> Failed to load orders
                    </div>
                  </TableCell>
                </TableRow>
              ) : !orders || orders.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center py-12 text-muted-foreground"
                  >
                    <div className="flex flex-col items-center justify-center gap-2">
                      <FileText className="w-8 h-8 opacity-20" />
                      <p>No purchase orders generated yet.</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                orders.map((po: any) => (
                  <TableRow key={po.id}>
                    <TableCell className="font-medium font-mono">
                      {po.po_number}
                    </TableCell>
                    <TableCell>
                      {(po as any).vendor?.name || "Unknown Vendor"}
                    </TableCell>
                    <TableCell>
                      {formatCurrency(po.total_amount, po.currency)}
                    </TableCell>
                    <TableCell>
                      {po.issued_at
                        ? new Date(po.issued_at).toLocaleDateString()
                        : "-"}
                    </TableCell>
                    <TableCell>{getStatusBadge(po.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Download PDF"
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                      </div>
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

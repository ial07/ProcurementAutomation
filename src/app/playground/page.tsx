"use client";

import { useVendors } from "@/application/hooks/use-vendors";
import { useMyPurchaseRequests } from "@/application/hooks/use-purchase-requests";
import { usePurchaseOrders } from "@/application/hooks/use-purchase-orders";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PlaygroundPage() {
  const { data: vendors, isLoading: loadingVendors } = useVendors();
  const { data: requests, isLoading: loadingRequests } =
    useMyPurchaseRequests();
  const { data: orders, isLoading: loadingOrders } = usePurchaseOrders();

  return (
    <div className="p-8 space-y-8 bg-slate-950 min-h-screen text-white">
      <h1 className="text-3xl font-bold">Data Access Playground</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">Vendors</CardTitle>
          </CardHeader>
          <CardContent>
            {loadingVendors ? (
              "Loading..."
            ) : (
              <pre className="text-xs overflow-auto max-h-40 bg-slate-950 p-2 rounded text-green-400">
                {JSON.stringify(vendors, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">My Requests</CardTitle>
          </CardHeader>
          <CardContent>
            {loadingRequests ? (
              "Loading..."
            ) : (
              <pre className="text-xs overflow-auto max-h-40 bg-slate-950 p-2 rounded text-blue-400">
                {JSON.stringify(requests, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>

        <Card className="bg-slate-900 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">Purchase Orders</CardTitle>
          </CardHeader>
          <CardContent>
            {loadingOrders ? (
              "Loading..."
            ) : (
              <pre className="text-xs overflow-auto max-h-40 bg-slate-950 p-2 rounded text-purple-400">
                {JSON.stringify(orders, null, 2)}
              </pre>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

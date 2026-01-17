"use client";

import { useVendors } from "@/application/hooks/use-vendors";
import { VendorForm } from "./components/vendor-form";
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
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { AlertCircle, Search } from "lucide-react";

export default function VendorsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const {
    data: vendors,
    isLoading,
    error,
  } = useVendors({ search: searchTerm });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            AI Vendor Database
          </h2>
          <p className="text-muted-foreground">
            AI uses this database to recommend the best vendors for each
            request.
          </p>
        </div>
        <VendorForm />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Registered Vendors</CardTitle>
          <CardDescription>
            AI analyzes vendor performance to make smarter recommendations.
          </CardDescription>
          <div className="pt-4">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search vendors by name..."
                className="pl-8 max-w-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-8 text-muted-foreground"
                  >
                    Loading vendors...
                  </TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-8 text-red-500"
                  >
                    <div className="flex items-center justify-center gap-2">
                      <AlertCircle className="h-4 w-4" />
                      Failed to load vendors
                    </div>
                  </TableCell>
                </TableRow>
              ) : vendors?.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-8 text-muted-foreground"
                  >
                    No vendors yet. Add vendors so AI can recommend them for
                    requests.
                  </TableCell>
                </TableRow>
              ) : (
                vendors?.map((vendor) => (
                  <TableRow key={vendor.id}>
                    <TableCell className="font-medium">{vendor.name}</TableCell>
                    <TableCell className="capitalize">
                      {vendor.category}
                    </TableCell>
                    <TableCell>{vendor.email}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          vendor.rating && vendor.rating >= 4
                            ? "success"
                            : "secondary"
                        }
                      >
                        {vendor.rating
                          ? `${vendor.rating.toFixed(1)} / 5.0`
                          : "N/A"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={vendor.is_active ? "outline" : "destructive"}
                      >
                        {vendor.is_active ? "Active" : "Inactive"}
                      </Badge>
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

"use client";

import { RequestList } from "./components/request-list";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Plus } from "lucide-react";
import Link from "next/link";

export default function RequestsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">My AI Requests</h2>
          <p className="text-muted-foreground">
            Describe what you need — AI handles categorization, pricing, and
            routing.
          </p>
        </div>
        <Link href="/dashboard/requests/create">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Tell AI What You Need
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>AI-Processed Requests</CardTitle>
          <CardDescription>
            Each request was analyzed by AI for category, cost, and approval
            routing.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RequestList />
        </CardContent>
      </Card>
    </div>
  );
}

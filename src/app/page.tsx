import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="container mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-white mb-4">
            AI Procurement Agent
          </h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto">
            Automate your internal procurement processes with AI-powered
            purchase requests, approvals, and vendor management.
          </p>
          <div className="mt-8 flex gap-4 justify-center">
            <Link href="/login">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                Get Started
              </Button>
            </Link>
            <Link href="/api/health">
              <Button
                size="lg"
                variant="outline"
                className="border-slate-600 text-slate-300 hover:bg-slate-800"
              >
                API Status
              </Button>
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">AI-Assisted Requests</CardTitle>
              <CardDescription className="text-slate-400">
                Submit natural language purchase requests. AI classifies,
                estimates prices, and generates structured summaries.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Smart Approvals</CardTitle>
              <CardDescription className="text-slate-400">
                Rule-based auto-approval for low-risk purchases. Streamlined
                workflow for manual approval when needed.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Invoice Validation</CardTitle>
              <CardDescription className="text-slate-400">
                AI extracts invoice data and validates against POs. Automatic
                flagging of mismatches and discrepancies.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Tech Stack Info */}
        <div className="mt-16 text-center text-slate-500 text-sm">
          <p>
            Built with Next.js, TypeScript, Supabase, TanStack Query, and
            shadcn/ui
          </p>
        </div>
      </div>
    </main>
  );
}

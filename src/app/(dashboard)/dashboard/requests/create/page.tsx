"use client";

import { useSession } from "@/application/hooks/use-session";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  Sparkles,
  AlertCircle,
  CheckCircle,
  Code,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { createAIRequest } from "@/application/actions/ai-requests.actions";

export default function CreateRequestPage() {
  const router = useRouter();
  const { user } = useSession();

  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [debugInfo, setDebugInfo] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!description.trim()) {
      toast.error("Please enter a description");
      return;
    }

    if (!user?.id) {
      toast.error("Authentication required");
      return;
    }

    setIsSubmitting(true);
    setResult(null);
    setDebugInfo(null);

    try {
      const data = await createAIRequest(description);

      setResult(data);
      setDebugInfo(data.debug_info);
      toast.success("Request processed successfully!");
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/requests">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            New Smart Request
          </h2>
          <p className="text-muted-foreground">
            Just describe what you need. AI will handle the details.
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Request Description</CardTitle>
            <CardDescription>
              Be as specific as possible about the item or service.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Textarea
                  placeholder="I need a new MacBook Pro M3 for the design team. It should have 32GB RAM and 1TB SSD. Budget is around $3,500..."
                  className="min-h-[200px] resize-none"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={isSubmitting || !!result}
                />
              </div>

              {!result && (
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting || !description.trim()}
                >
                  {isSubmitting ? (
                    <>
                      <Sparkles className="mr-2 h-4 w-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" />
                      Analyze & Create Request
                    </>
                  )}
                </Button>
              )}
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6 md:col-span-1">
          {/* AI Result Card */}
          {result && (
            <Card className="border-green-200 bg-green-50 dark:bg-green-900/10 dark:border-green-900">
              <CardHeader>
                <CardTitle className="flex items-center text-green-700 dark:text-green-400">
                  <CheckCircle className="w-5 h-5 mr-2" />
                  Request Created
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs text-muted-foreground">
                      Category
                    </Label>
                    <div className="font-medium">
                      {result.ai_analysis.category}
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">
                      Est. Price
                    </Label>
                    <div className="font-medium">
                      {formatCurrency(
                        result.data.estimated_price,
                        result.data.currency
                      )}
                    </div>
                  </div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">
                    AI Summary
                  </Label>
                  <p className="text-sm italic text-muted-foreground">
                    "{result.ai_analysis.summary}"
                  </p>
                </div>

                <div className="pt-2">
                  <Link href="/dashboard/requests">
                    <Button variant="outline" className="w-full">
                      View All Requests
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Debug Info Card */}
          {(debugInfo || isSubmitting) && (
            <Card className="border-dashed">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-mono flex items-center">
                  <Code className="w-4 h-4 mr-2" />
                  AI Debug Info
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isSubmitting ? (
                  <div className="text-sm text-muted-foreground animate-pulse">
                    Generating prompt...
                    <br />
                    Calling OpenAI API...
                    <br />
                    Extracting JSON...
                  </div>
                ) : debugInfo ? (
                  <div className="space-y-4">
                    <div>
                      <Label className="text-xs font-mono text-muted-foreground">
                        LLM Prompt
                      </Label>
                      <div className="bg-slate-100 dark:bg-slate-900 p-2 rounded text-xs font-mono overflow-auto max-h-[150px] whitespace-pre-wrap">
                        {debugInfo.prompt}
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs font-mono text-muted-foreground">
                        LLM Response (JSON)
                      </Label>
                      <div className="bg-slate-100 dark:bg-slate-900 p-2 rounded text-xs font-mono overflow-auto max-h-[150px] whitespace-pre-wrap">
                        {JSON.stringify(debugInfo.response, null, 2)}
                      </div>
                    </div>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

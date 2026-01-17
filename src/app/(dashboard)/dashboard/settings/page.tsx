"use client";

import { useEffect, useState } from "react";
import {
  getSystemSettings,
  saveSystemSettings,
  type SystemSettings,
} from "@/application/actions/settings.actions";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Loader2, Save, Lock } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/application/hooks/use-session";

export default function SettingsPage() {
  const { user } = useSession();
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await getSystemSettings();
      setSettings(data);
    } catch (error) {
      console.error("Failed to load settings", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    setSaving(true);
    try {
      await saveSystemSettings(settings);
      toast.success("Settings saved successfully");
    } catch (error) {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const updateThreshold = (currency: string, value: string) => {
    if (!settings) return;
    setSettings({
      ...settings,
      approval_thresholds: {
        ...settings.approval_thresholds,
        [currency]: Number(value),
      },
    });
  };

  if (!user || user.role !== "admin") {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] space-y-4">
        <Lock className="w-12 h-12 text-slate-300" />
        <p className="text-muted-foreground">Access Restricted</p>
      </div>
    );
  }

  if (loading || !settings) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  // Helper to safely get threshold or default 0
  const getThreshold = (curr: string) =>
    settings.approval_thresholds[curr] || 0;

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">AI Settings</h2>
          <p className="text-muted-foreground">
            Configure how AI automates your procurement workflow.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>AI Auto-Approval</CardTitle>
            <CardDescription>
              AI will automatically approve requests below these thresholds.
              Requests above require human review.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Enable AI Auto-Approval</Label>
                <p className="text-sm text-muted-foreground">
                  If disabled, AI will route all requests for human approval.
                </p>
              </div>
              <Switch
                checked={settings.auto_approval_enabled}
                onCheckedChange={(checked) =>
                  setSettings({ ...settings, auto_approval_enabled: checked })
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>IDR Threshold</Label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-sm text-slate-500">
                    Rp
                  </span>
                  <Input
                    type="number"
                    className="pl-9"
                    value={getThreshold("IDR")}
                    onChange={(e) => updateThreshold("IDR", e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>USD Threshold</Label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-sm text-slate-500">
                    $
                  </span>
                  <Input
                    type="number"
                    className="pl-7"
                    value={getThreshold("USD")}
                    onChange={(e) => updateThreshold("USD", e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>EUR Threshold</Label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-sm text-slate-500">
                    €
                  </span>
                  <Input
                    type="number"
                    className="pl-7"
                    value={getThreshold("EUR")}
                    onChange={(e) => updateThreshold("EUR", e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>SGD Threshold</Label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-sm text-slate-500">
                    S$
                  </span>
                  <Input
                    type="number"
                    className="pl-8"
                    value={getThreshold("SGD")}
                    onChange={(e) => updateThreshold("SGD", e.target.value)}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}

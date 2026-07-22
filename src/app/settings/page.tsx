"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  OPT_CPT_FILTERS,
  OPT_CPT_FILTER_LABELS,
  TARGET_TERMS,
} from "@/lib/constants";
import type { SettingsDTO } from "@/lib/types";
import { Loader2, Save, ShieldCheck } from "lucide-react";

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsDTO | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => setSettings(d.settings));
  }, []);

  async function handleSave() {
    if (!settings) return;
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (!res.ok) throw new Error("Save failed");
      toast.success("Settings saved");
    } catch {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  }

  if (!settings) {
    return (
      <div className="flex h-64 items-center justify-center text-muted-foreground">
        <Loader2 className="mr-2 size-4 animate-spin" /> Loading settings...
      </div>
    );
  }

  function toggleCategory(cat: string) {
    setSettings((prev) => {
      if (!prev) return prev;
      const has = prev.preferredCategories.includes(cat);
      return {
        ...prev,
        preferredCategories: has
          ? prev.preferredCategories.filter((c) => c !== cat)
          : [...prev.preferredCategories, cat],
      };
    });
  }

  function toggleTerm(term: string) {
    setSettings((prev) => {
      if (!prev) return prev;
      const has = prev.preferredTerms.includes(term);
      return {
        ...prev,
        preferredTerms: has
          ? prev.preferredTerms.filter((t) => t !== term)
          : [...prev.preferredTerms, term],
      };
    });
  }

  return (
    <div className="flex flex-col gap-6 p-6 max-w-3xl pb-24">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Your profile, generation rules, and search preferences
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Profile</CardTitle>
          <CardDescription>Used to fill in generated resumes and cover letters</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label>Full name</Label>
            <Input
              value={settings.fullName}
              onChange={(e) => setSettings({ ...settings, fullName: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Email</Label>
            <Input
              value={settings.email}
              onChange={(e) => setSettings({ ...settings, email: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Phone</Label>
            <Input
              value={settings.phone}
              onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>School</Label>
            <Input
              value={settings.school}
              onChange={(e) => setSettings({ ...settings, school: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Graduation year</Label>
            <Input
              type="number"
              value={settings.gradYear ?? ""}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  gradYear: e.target.value ? Number(e.target.value) : null,
                })
              }
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Target roles</Label>
            <Input
              value={settings.targetRoles}
              onChange={(e) => setSettings({ ...settings, targetRoles: e.target.value })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Master resume</CardTitle>
          <CardDescription>
            Paste your full resume content here. Generated resumes will draw only from this —
            they will not invent experience.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            rows={10}
            value={settings.masterResume}
            onChange={(e) => setSettings({ ...settings, masterResume: e.target.value })}
            placeholder="Paste your resume content (education, experience, projects, skills)..."
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Resume generation rules</CardTitle>
          <CardDescription>
            Custom instructions applied every time a resume is generated (tone, format, sections
            to prioritize, length limits, etc.)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            rows={5}
            value={settings.resumeRules}
            onChange={(e) => setSettings({ ...settings, resumeRules: e.target.value })}
            placeholder="e.g. Always keep to one page. Lead with the most quantified bullet. Prioritize backend experience for SWE roles..."
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Cover letter generation rules</CardTitle>
          <CardDescription>
            Custom instructions applied every time a cover letter is generated
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            rows={5}
            value={settings.coverLetterRules}
            onChange={(e) => setSettings({ ...settings, coverLetterRules: e.target.value })}
            placeholder="e.g. Keep under 300 words. Open with a specific product/mission reference. Sign off formally..."
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <ShieldCheck className="size-4" /> OPT / CPT sponsorship filter
          </CardTitle>
          <CardDescription>
            Automatically hides roles from every view (map, kanban, sheets, dashboard) based on
            your work authorization needs
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Select
            value={settings.optCptFilter}
            onValueChange={(v) => v && setSettings({ ...settings, optCptFilter: v })}
          >
            <SelectTrigger className="w-full sm:w-96">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {OPT_CPT_FILTERS.map((f) => (
                <SelectItem key={f} value={f}>
                  {OPT_CPT_FILTER_LABELS[f]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Search preferences</CardTitle>
          <CardDescription>Preferred categories and terms (for reference across views)</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div>
            <Label className="mb-2 block">Categories</Label>
            <div className="flex flex-wrap gap-4">
              {CATEGORIES.map((c) => (
                <label key={c} className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={settings.preferredCategories.includes(c)}
                    onCheckedChange={() => toggleCategory(c)}
                  />
                  {CATEGORY_LABELS[c]}
                </label>
              ))}
            </div>
          </div>
          <div>
            <Label className="mb-2 block">Terms</Label>
            <div className="flex flex-wrap gap-4">
              {TARGET_TERMS.map((t) => (
                <label key={t} className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={settings.preferredTerms.includes(t)}
                    onCheckedChange={() => toggleTerm(t)}
                  />
                  {t}
                </label>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="fixed bottom-6 right-6">
        <Button size="lg" onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          Save settings
        </Button>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { SettingsDTO } from "@/lib/types";
import { Loader2, Save, Upload, Sparkles, FileText, X } from "lucide-react";

export default function ProfilePage() {
  const [settings, setSettings] = useState<SettingsDTO | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [inferring, setInferring] = useState(false);
  const [inferText, setInferText] = useState("");
  const [inferPreview, setInferPreview] = useState<Partial<SettingsDTO> | null>(null);
  const resumeFileInput = useRef<HTMLInputElement>(null);
  const inferFileInput = useRef<HTMLInputElement>(null);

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
      toast.success("Profile saved");
    } catch {
      toast.error("Failed to save profile");
    } finally {
      setSaving(false);
    }
  }

  async function uploadFile(file: File): Promise<string | null> {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/personal/upload-resume", { method: "POST", body: formData });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Failed to read that file");
      return null;
    }
    return data.text as string;
  }

  async function handleResumeUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !settings) return;
    setUploading(true);
    try {
      const text = await uploadFile(file);
      if (text) {
        setSettings({ ...settings, masterResume: text, masterResumeFilename: file.name });
        toast.success(`Extracted text from ${file.name}`);
      }
    } finally {
      setUploading(false);
    }
  }

  async function runInfer(text: string) {
    if (!text.trim()) {
      toast.error("Paste or upload some text first");
      return;
    }
    setInferring(true);
    setInferPreview(null);
    try {
      const res = await fetch("/api/personal/infer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Extraction failed");
      setInferPreview(data.profile);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Extraction failed");
    } finally {
      setInferring(false);
    }
  }

  async function handleInferFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const text = await uploadFile(file);
      if (text) {
        setInferText(text);
        await runInfer(text);
      }
    } finally {
      setUploading(false);
    }
  }

  function applyInferredField(field: keyof SettingsDTO) {
    if (!settings || !inferPreview) return;
    const value = inferPreview[field];
    if (value === null || value === undefined) return;
    setSettings({ ...settings, [field]: value } as SettingsDTO);
  }

  function applyAllInferred() {
    if (!settings || !inferPreview) return;
    const next = { ...settings };
    for (const [key, value] of Object.entries(inferPreview)) {
      if (value !== null && value !== undefined) {
        (next as Record<string, unknown>)[key] = value;
      }
    }
    setSettings(next);
    toast.success("Applied extracted fields — review and save");
  }

  if (!settings) {
    return (
      <div className="flex h-64 items-center justify-center text-muted-foreground">
        <Loader2 className="mr-2 size-4 animate-spin" /> Loading profile...
      </div>
    );
  }

  const inferFields: { key: keyof SettingsDTO; label: string }[] = [
    { key: "fullName", label: "Full name" },
    { key: "email", label: "Email" },
    { key: "phone", label: "Phone" },
    { key: "school", label: "School" },
    { key: "gradYear", label: "Graduation year" },
    { key: "linkedinUrl", label: "LinkedIn" },
    { key: "githubUrl", label: "GitHub" },
    { key: "portfolioUrl", label: "Portfolio" },
    { key: "targetRoles", label: "Target roles" },
  ];

  return (
    <div className="flex flex-col gap-6 p-6 max-w-3xl pb-24">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Personal Info</h1>
        <p className="text-sm text-muted-foreground">
          Your contact details and master resume — everything generated resumes and cover
          letters draw from
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Contact info</CardTitle>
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
          <div className="flex flex-col gap-1.5">
            <Label>LinkedIn URL</Label>
            <Input
              value={settings.linkedinUrl}
              onChange={(e) => setSettings({ ...settings, linkedinUrl: e.target.value })}
              placeholder="https://linkedin.com/in/..."
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>GitHub URL</Label>
            <Input
              value={settings.githubUrl}
              onChange={(e) => setSettings({ ...settings, githubUrl: e.target.value })}
              placeholder="https://github.com/..."
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Portfolio URL</Label>
            <Input
              value={settings.portfolioUrl}
              onChange={(e) => setSettings({ ...settings, portfolioUrl: e.target.value })}
              placeholder="https://..."
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Sparkles className="size-4" /> Infer from a cover letter (or any document)
          </CardTitle>
          <CardDescription>
            Paste or upload a cover letter, old resume, or bio — the fields it can find get
            extracted below for you to review and apply. Nothing is saved until you apply and
            hit Save.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Textarea
            rows={6}
            value={inferText}
            onChange={(e) => setInferText(e.target.value)}
            placeholder="Paste a cover letter or other document here..."
          />
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => runInfer(inferText)}
              disabled={inferring || uploading}
            >
              {inferring ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
              Extract info from pasted text
            </Button>
            <Button
              variant="outline"
              onClick={() => inferFileInput.current?.click()}
              disabled={inferring || uploading}
            >
              {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
              Upload a file instead
            </Button>
            <input
              ref={inferFileInput}
              type="file"
              accept=".pdf,.docx,.txt,.md"
              className="hidden"
              onChange={handleInferFileUpload}
            />
          </div>

          {inferPreview && (
            <div className="flex flex-col gap-2 rounded-md border p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Extracted fields</span>
                <Button size="sm" onClick={applyAllInferred}>
                  Apply all
                </Button>
              </div>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {inferFields.map(({ key, label }) => {
                  const value = inferPreview[key];
                  if (value === null || value === undefined || value === "") return null;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => applyInferredField(key)}
                      className="flex items-center justify-between gap-2 rounded border px-2 py-1.5 text-left text-xs hover:bg-accent"
                    >
                      <span className="text-muted-foreground">{label}</span>
                      <span className="font-medium truncate max-w-[60%]">{String(value)}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-muted-foreground">
                Click a field to apply just that one, or &ldquo;Apply all&rdquo; for everything found.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Master resume</CardTitle>
          <CardDescription>
            Paste your full resume content, or upload a file. Generated resumes will draw only
            from this — they will not invent experience.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              onClick={() => resumeFileInput.current?.click()}
              disabled={uploading}
            >
              {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
              Upload resume (.pdf, .docx, .txt)
            </Button>
            <input
              ref={resumeFileInput}
              type="file"
              accept=".pdf,.docx,.txt,.md"
              className="hidden"
              onChange={handleResumeUpload}
            />
            {settings.masterResumeFilename && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <FileText className="size-3.5" /> {settings.masterResumeFilename}
                <button
                  type="button"
                  onClick={() => setSettings({ ...settings, masterResumeFilename: "" })}
                  className="ml-1 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3" />
                </button>
              </span>
            )}
          </div>
          <Textarea
            rows={14}
            value={settings.masterResume}
            onChange={(e) =>
              setSettings({ ...settings, masterResume: e.target.value, masterResumeFilename: "" })
            }
            placeholder="Paste your resume content (education, experience, projects, skills)..."
          />
        </CardContent>
      </Card>

      <div className="fixed bottom-6 right-6">
        <Button size="lg" onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          Save profile
        </Button>
      </div>
    </div>
  );
}

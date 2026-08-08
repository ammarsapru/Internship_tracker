"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  KANBAN_STATUSES,
  KANBAN_LABELS,
  CATEGORY_LABELS,
  SPONSORSHIP_LABELS,
  type KanbanStatus,
} from "@/lib/constants";
import { sourceLabel, formatSalary } from "@/lib/utils";
import type { InternshipDTO } from "@/lib/types";
import {
  ArrowLeft,
  ExternalLink,
  FileText,
  Mail,
  Building2,
  Loader2,
  Copy,
  MapPin,
  GitBranch,
  DollarSign,
  Lightbulb,
} from "lucide-react";

type Doc = { id: string; type: string; content: string; createdAt: string };

const GENERATORS: { type: string; label: string; tabLabel: string; icon: typeof FileText }[] = [
  { type: "RESUME", label: "Generate resume", tabLabel: "Resume", icon: FileText },
  { type: "COVER_LETTER", label: "Generate cover letter", tabLabel: "Cover letter", icon: Mail },
  {
    type: "COMPANY_INFO",
    label: "Find out more about company",
    tabLabel: "Company info",
    icon: Building2,
  },
  {
    type: "PROJECT_RECOMMENDATIONS",
    label: "Recommend projects to fill gaps",
    tabLabel: "Project ideas",
    icon: Lightbulb,
  },
];

export function InternshipDetail({
  internship,
  initialDocuments,
}: {
  internship: InternshipDTO;
  initialDocuments: Doc[];
}) {
  const [status, setStatus] = useState<KanbanStatus>(
    internship.application?.status ?? "WISHLIST"
  );
  const [notes, setNotes] = useState(internship.application?.notes ?? "");
  const [documents, setDocuments] = useState<Doc[]>(initialDocuments);
  const [generating, setGenerating] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>(
    initialDocuments[0]?.type ?? "RESUME"
  );
  const [, startTransition] = useTransition();

  async function handleStatusChange(next: KanbanStatus) {
    setStatus(next);
    await fetch(`/api/applications/${internship.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
  }

  function handleNotesBlur() {
    startTransition(async () => {
      await fetch(`/api/applications/${internship.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes }),
      });
    });
  }

  async function handleGenerate(type: string) {
    setGenerating(type);
    setActiveTab(type);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ internshipId: internship.id, type }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setDocuments((prev) => [data.document, ...prev]);
      toast.success("Generated successfully");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Generation failed");
    } finally {
      setGenerating(null);
    }
  }

  function copyContent(content: string) {
    navigator.clipboard.writeText(content);
    toast.success("Copied to clipboard");
  }

  const latestByType = (type: string) => documents.find((d) => d.type === type);

  return (
    <div className="flex flex-col gap-6 p-6 max-w-5xl">
      <Link
        href="/kanban"
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground w-fit"
      >
        <ArrowLeft className="size-3.5" /> Back
      </Link>

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              {internship.company} {internship.isFaang && "🔥"}
            </h1>
            <p className="text-muted-foreground">{internship.role}</p>
          </div>
          <Button
            variant="outline"
            render={<a href={internship.url} target="_blank" rel="noreferrer" />}
          >
            View listing <ExternalLink className="ml-1 size-3.5" />
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">{CATEGORY_LABELS[internship.category]}</Badge>
          <Badge variant="outline">{SPONSORSHIP_LABELS[internship.sponsorship]}</Badge>
          {internship.terms.map((t) => (
            <Badge key={t} variant="secondary">
              {t}
            </Badge>
          ))}
          {internship.isPartTime && <Badge variant="secondary">Part-time / school year</Badge>}
          {internship.requiresGrad && <Badge variant="secondary">Advanced degree</Badge>}
        </div>
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-4" />
          {internship.locations.join(" · ")}
        </div>
        {formatSalary(internship.salaryMin, internship.salaryMax, internship.salaryInterval) && (
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <DollarSign className="size-4" />
            {formatSalary(internship.salaryMin, internship.salaryMax, internship.salaryInterval)}
          </div>
        )}
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <GitBranch className="size-4" />
          <span>
            Sourced from {internship.sourceRepos.map(sourceLabel).join(" & ")}
            {internship.sourceRepos.length > 1 && " (cross-posted)"}
          </span>
        </div>
      </div>

      {internship.description && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Job description</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="whitespace-pre-wrap rounded-md border bg-muted/30 p-4 text-sm font-sans max-h-96 overflow-auto">
              {internship.description}
            </pre>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Application tracking</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label>Status</Label>
            <Select value={status} onValueChange={(v) => handleStatusChange(v as KanbanStatus)}>
              <SelectTrigger className="w-56">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {KANBAN_STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {KANBAN_LABELS[s]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Notes</Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              onBlur={handleNotesBlur}
              placeholder="Recruiter contacts, interview prep notes, referral status..."
              rows={4}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Generate application materials</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p className="text-xs text-muted-foreground">
            Generation runs through your locally logged-in Claude Code CLI session — no API
            key required. Configure rules under Settings.
          </p>
          <div className="flex flex-wrap gap-2">
            {GENERATORS.map((g) => (
              <Button
                key={g.type}
                variant="outline"
                disabled={generating !== null}
                onClick={() => handleGenerate(g.type)}
              >
                {generating === g.type ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <g.icon className="size-4" />
                )}
                {g.label}
              </Button>
            ))}
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="w-full max-w-full justify-start overflow-x-auto sm:w-fit">
              {GENERATORS.map((g) => (
                <TabsTrigger key={g.type} value={g.type} className="shrink-0">
                  {g.tabLabel}
                </TabsTrigger>
              ))}
            </TabsList>
            {GENERATORS.map((g) => {
              const doc = latestByType(g.type);
              return (
                <TabsContent key={g.type} value={g.type} className="mt-3">
                  {doc ? (
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">
                          Generated {new Date(doc.createdAt).toLocaleString()}
                        </span>
                        <Button size="sm" variant="ghost" onClick={() => copyContent(doc.content)}>
                          <Copy className="size-3.5" /> Copy
                        </Button>
                      </div>
                      <pre className="whitespace-pre-wrap rounded-md border bg-muted/30 p-4 text-sm font-sans max-h-[32rem] overflow-auto">
                        {doc.content}
                      </pre>
                    </div>
                  ) : (
                    <div className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">
                      Nothing generated yet. Click &ldquo;{g.label}&rdquo; above.
                    </div>
                  )}
                </TabsContent>
              );
            })}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

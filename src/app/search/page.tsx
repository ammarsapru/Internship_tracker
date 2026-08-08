"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  JOBSPY_SITES,
  JOBSPY_SITE_LABELS,
  JOBSPY_JOB_TYPES,
  CATEGORY_LABELS,
  KANBAN_LABELS,
} from "@/lib/constants";
import type { InternshipDTO, SearchQueryDTO } from "@/lib/types";
import {
  Loader2,
  Search,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  FileText,
  Mail,
} from "lucide-react";

function formatSalary(i: InternshipDTO) {
  if (i.salaryMin == null && i.salaryMax == null) return null;
  const fmt = (n: number) => `$${Math.round(n).toLocaleString()}`;
  const range =
    i.salaryMin != null && i.salaryMax != null
      ? `${fmt(i.salaryMin)}–${fmt(i.salaryMax)}`
      : fmt((i.salaryMin ?? i.salaryMax)!);
  const interval = i.salaryInterval ? `/${i.salaryInterval.replace("yearly", "yr").replace("hourly", "hr")}` : "";
  return `${range}${interval}`;
}

export default function SearchPage() {
  const [sites, setSites] = useState<string[]>(["linkedin", "indeed"]);
  const [searchTerm, setSearchTerm] = useState("software engineer intern");
  const [location, setLocation] = useState("United States");
  const [jobType, setJobType] = useState<string>("internship");
  const [isRemote, setIsRemote] = useState(false);
  const [easyApply, setEasyApply] = useState(false);
  const [hoursOld, setHoursOld] = useState<string>("");
  const [resultsWanted, setResultsWanted] = useState<string>("20");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [proxies, setProxies] = useState("");

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<InternshipDTO[] | null>(null);
  const [lastQuery, setLastQuery] = useState<SearchQueryDTO | null>(null);
  const [history, setHistory] = useState<SearchQueryDTO[]>([]);
  const [generatingKey, setGeneratingKey] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/jobspy/history")
      .then((r) => r.json())
      .then((d) => setHistory(d.searches ?? []));
  }, []);

  function toggleSite(site: string) {
    setSites((prev) => (prev.includes(site) ? prev.filter((s) => s !== site) : [...prev, site]));
  }

  async function runSearch() {
    if (!searchTerm.trim()) {
      toast.error("Enter a search term");
      return;
    }
    if (sites.length === 0) {
      toast.error("Select at least one site");
      return;
    }
    setLoading(true);
    setResults(null);
    try {
      const res = await fetch("/api/jobspy/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siteNames: sites,
          searchTerm,
          location: location || undefined,
          jobType: jobType === "any" ? undefined : jobType,
          isRemote,
          easyApply: easyApply || undefined,
          hoursOld: hoursOld ? Number(hoursOld) : undefined,
          resultsWanted: resultsWanted ? Number(resultsWanted) : undefined,
          proxies: proxies
            .split(/[\n,]/)
            .map((p) => p.trim())
            .filter(Boolean),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Search failed");
      setResults(data.internships);
      setLastQuery(data.searchQuery);
      setHistory((prev) => [data.searchQuery, ...prev].slice(0, 20));
      toast.success(
        `Found ${data.searchQuery.resultCount} listings (${data.searchQuery.newCount} new, added to your tracker)`
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Search failed");
    } finally {
      setLoading(false);
    }
  }

  async function quickGenerate(internshipId: string, type: "RESUME" | "COVER_LETTER") {
    const key = `${internshipId}:${type}`;
    setGeneratingKey(key);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ internshipId, type }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      toast.success(`${type === "RESUME" ? "Resume" : "Cover letter"} generated`, {
        action: {
          label: "View",
          onClick: () => {
            window.location.href = `/internships/${internshipId}`;
          },
        },
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Generation failed");
    } finally {
      setGeneratingKey(null);
    }
  }

  return (
    <div className="flex flex-col gap-6 p-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Job Search</h1>
        <p className="text-sm text-muted-foreground">
          Live search across job boards via{" "}
          <a
            href="https://github.com/speedyapply/JobSpy"
            target="_blank"
            rel="noreferrer"
            className="underline"
          >
            JobSpy
          </a>{" "}
          — read-only public listings, no login required. Results are added straight into your
          tracker, deduplicated against everything already there.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Search parameters</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label>Search term</Label>
              <Input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Location</Label>
              <Input value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
          </div>

          <div>
            <Label className="mb-2 block">Sites</Label>
            <div className="flex flex-wrap gap-4">
              {JOBSPY_SITES.map((s) => (
                <label key={s} className="flex items-center gap-2 text-sm">
                  <Checkbox checked={sites.includes(s)} onCheckedChange={() => toggleSite(s)} />
                  {JOBSPY_SITE_LABELS[s]}
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1.5">
              <Label>Job type</Label>
              <Select value={jobType} onValueChange={(v) => v && setJobType(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any</SelectItem>
                  {JOBSPY_JOB_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Posted within (hours)</Label>
              <Input
                type="number"
                placeholder="e.g. 72"
                value={hoursOld}
                onChange={(e) => setHoursOld(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Results per site</Label>
              <Input
                type="number"
                max={100}
                value={resultsWanted}
                onChange={(e) => setResultsWanted(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm">
              <Switch checked={isRemote} onCheckedChange={setIsRemote} />
              Remote only
            </label>
            <label className="flex items-center gap-2 text-sm">
              <Switch checked={easyApply} onCheckedChange={setEasyApply} />
              Easy Apply only (LinkedIn / Indeed)
            </label>
          </div>

          <div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAdvanced((v) => !v)}
              className="px-0"
            >
              {showAdvanced ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
              Advanced
            </Button>
            {showAdvanced && (
              <div className="flex flex-col gap-1.5 mt-2">
                <Label>Proxies (optional, one per line)</Label>
                <Textarea
                  rows={3}
                  placeholder={"e.g. http://user:pass@1.2.3.4:8080"}
                  value={proxies}
                  onChange={(e) => setProxies(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  LinkedIn rate-limits unauthenticated scraping around the 10th page from a single
                  IP. If a LinkedIn search comes back empty or errors, add proxies here or reduce
                  results per site.
                </p>
              </div>
            )}
          </div>

          <div>
            <Button onClick={runSearch} disabled={loading}>
              {loading ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />}
              Run search
            </Button>
          </div>
        </CardContent>
      </Card>

      {loading && (
        <div className="flex items-center justify-center gap-2 py-10 text-muted-foreground">
          <Loader2 className="size-4 animate-spin" /> Searching {sites.length} site
          {sites.length === 1 ? "" : "s"}... this can take up to a minute.
        </div>
      )}

      {results && !loading && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Results
              {lastQuery && (
                <span className="ml-2 text-sm font-normal text-muted-foreground">
                  {lastQuery.resultCount} found · {lastQuery.newCount} new
                </span>
              )}
            </CardTitle>
            <CardDescription>
              All results were added to your tracker (Wishlist by default) — dedup by URL means
              re-running a search is safe.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col divide-y">
            {results.map((i) => (
              <div key={i.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="flex flex-col gap-1">
                  <Link href={`/internships/${i.id}`} className="font-medium hover:underline">
                    {i.company} — {i.role} {i.isFaang && "🔥"}
                  </Link>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                    <span>{i.locations.join(", ")}</span>
                    <span>·</span>
                    <span>{CATEGORY_LABELS[i.category]}</span>
                    {formatSalary(i) && (
                      <>
                        <span>·</span>
                        <span>{formatSalary(i)}</span>
                      </>
                    )}
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                      {i.sourceRepo.replace("jobspy:", "")}
                    </Badge>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">{KANBAN_LABELS[i.application?.status ?? "WISHLIST"]}</Badge>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={generatingKey !== null}
                    onClick={() => quickGenerate(i.id, "RESUME")}
                    title="Generate resume"
                  >
                    {generatingKey === `${i.id}:RESUME` ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <FileText className="size-3.5" />
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={generatingKey !== null}
                    onClick={() => quickGenerate(i.id, "COVER_LETTER")}
                    title="Generate cover letter"
                  >
                    {generatingKey === `${i.id}:COVER_LETTER` ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Mail className="size-3.5" />
                    )}
                  </Button>
                  <a
                    href={i.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <ExternalLink className="size-4" />
                  </a>
                </div>
              </div>
            ))}
            {results.length === 0 && (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No results. Try broadening the search, or check the Advanced section if LinkedIn
                came back empty (rate limiting).
              </p>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent searches</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col divide-y">
          {history.map((h) => (
            <div key={h.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
              <div>
                <span className="font-medium">{h.searchTerm}</span>{" "}
                <span className="text-muted-foreground">
                  · {h.siteNames.join(", ")} {h.location && `· ${h.location}`}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                {h.status === "ERROR" ? (
                  <Badge variant="destructive">Failed</Badge>
                ) : (
                  <span>
                    {h.resultCount} found · {h.newCount} new
                  </span>
                )}
                <span>{new Date(h.createdAt).toLocaleString()}</span>
              </div>
            </div>
          ))}
          {history.length === 0 && (
            <p className="py-4 text-center text-sm text-muted-foreground">
              No searches yet — run one above.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { useInternships } from "@/hooks/use-internships";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InternshipsDataGrid } from "@/components/internships-data-grid";
import { CATEGORIES, CATEGORY_LABELS, TARGET_TERMS } from "@/lib/constants";
import { Search } from "lucide-react";

export default function SheetsPage() {
  const [search, setSearch] = useState("");
  const { internships, loading } = useInternships({
    search,
    category: "ALL",
    term: "ALL",
    sourceRepo: "ALL",
  });
  const [workbook, setWorkbook] = useState<string>("ALL");
  const [sheet, setSheet] = useState<string>("ALL");

  const workbookRows = useMemo(
    () => (workbook === "ALL" ? internships : internships.filter((i) => i.category === workbook)),
    [internships, workbook]
  );

  const sheetRows = useMemo(
    () => (sheet === "ALL" ? workbookRows : workbookRows.filter((i) => i.terms.includes(sheet))),
    [workbookRows, sheet]
  );

  return (
    <div className="flex flex-col gap-4 p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Sheets & Workbooks</h1>
        <p className="text-sm text-muted-foreground">
          Browse internships as spreadsheets, organized into a workbook per role type
        </p>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
        <Input
          placeholder="Search company or role..."
          className="pl-8"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <Tabs value={workbook} onValueChange={setWorkbook}>
        <TabsList className="w-full max-w-full justify-start overflow-x-auto">
          <TabsTrigger value="ALL" className="shrink-0">
            All roles
          </TabsTrigger>
          {CATEGORIES.map((c) => (
            <TabsTrigger key={c} value={c} className="shrink-0">
              {CATEGORY_LABELS[c]}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={workbook} className="mt-4 flex flex-col gap-3">
          <Tabs value={sheet} onValueChange={setSheet}>
            <TabsList className="w-full max-w-full justify-start overflow-x-auto sm:w-fit">
              <TabsTrigger value="ALL" className="shrink-0">
                All terms
              </TabsTrigger>
              {TARGET_TERMS.map((t) => (
                <TabsTrigger key={t} value={t} className="shrink-0">
                  {t}
                </TabsTrigger>
              ))}
            </TabsList>
            <TabsContent value={sheet} className="mt-3">
              {loading ? (
                <div className="flex h-64 items-center justify-center text-muted-foreground">
                  Loading...
                </div>
              ) : (
                <InternshipsDataGrid rows={sheetRows} />
              )}
            </TabsContent>
          </Tabs>
        </TabsContent>
      </Tabs>
    </div>
  );
}

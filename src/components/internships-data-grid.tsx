"use client";

import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  KANBAN_LABELS,
  SPONSORSHIP_LABELS,
  SOURCE_REPO_LABELS,
  type SourceRepo,
} from "@/lib/constants";
import type { InternshipDTO } from "@/lib/types";

function sourceRepoLabel(repo: string) {
  return SOURCE_REPO_LABELS[repo as SourceRepo] ?? repo;
}

export function InternshipsDataGrid({ rows }: { rows: InternshipDTO[] }) {
  const columns: GridColDef<InternshipDTO>[] = [
    {
      field: "company",
      headerName: "Company",
      flex: 1,
      minWidth: 140,
      renderCell: (params) => (
        <Link href={`/internships/${params.row.id}`} className="font-medium hover:underline">
          {params.row.company}
          {params.row.isFaang ? " 🔥" : ""}
        </Link>
      ),
    },
    { field: "role", headerName: "Role", flex: 1.5, minWidth: 220 },
    {
      field: "locations",
      headerName: "Location",
      flex: 1,
      minWidth: 150,
      valueGetter: (_value, row) => row.locations.join(", "),
    },
    {
      field: "terms",
      headerName: "Terms",
      width: 160,
      valueGetter: (_value, row) => row.terms.join(", "),
    },
    {
      field: "sponsorship",
      headerName: "Sponsorship",
      width: 190,
      valueGetter: (_value, row) => SPONSORSHIP_LABELS[row.sponsorship],
    },
    {
      field: "status",
      headerName: "Status",
      width: 140,
      renderCell: (params) => (
        <Badge variant="secondary">
          {KANBAN_LABELS[params.row.application?.status ?? "WISHLIST"]}
        </Badge>
      ),
    },
    {
      field: "sourceRepo",
      headerName: "Source",
      width: 170,
      valueGetter: (_value, row) => sourceRepoLabel(row.sourceRepo),
      renderCell: (params) => (
        <div className="flex items-center gap-1">
          <span>{sourceRepoLabel(params.row.sourceRepo)}</span>
          {params.row.sourceRepos.length > 1 && (
            <Badge variant="outline" className="text-[10px] px-1 py-0">
              +{params.row.sourceRepos.length - 1}
            </Badge>
          )}
        </div>
      ),
    },
    {
      field: "url",
      headerName: "Apply",
      width: 90,
      sortable: false,
      renderCell: (params) => (
        <a
          href={params.row.url}
          target="_blank"
          rel="noreferrer"
          className="text-primary hover:underline"
        >
          Link
        </a>
      ),
    },
  ];

  return (
    <div className="w-full" style={{ height: 560 }}>
      <DataGrid
        rows={rows}
        columns={columns}
        density="compact"
        disableRowSelectionOnClick
        initialState={{
          pagination: { paginationModel: { pageSize: 25 } },
        }}
        pageSizeOptions={[10, 25, 50, 100]}
      />
    </div>
  );
}

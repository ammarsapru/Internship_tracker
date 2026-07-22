"use client";

import { Input } from "@/components/ui/input";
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
  SOURCE_REPOS,
  SOURCE_REPO_LABELS,
  TARGET_TERMS,
} from "@/lib/constants";
import { Search } from "lucide-react";

export type FilterState = {
  search: string;
  category: string;
  term: string;
  sourceRepo: string;
};

export function InternshipFilterBar({
  value,
  onChange,
}: {
  value: FilterState;
  onChange: (next: FilterState) => void;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
        <Input
          placeholder="Search company or role..."
          className="pl-8"
          value={value.search}
          onChange={(e) => onChange({ ...value, search: e.target.value })}
        />
      </div>
      <Select
        value={value.category}
        onValueChange={(category) => category && onChange({ ...value, category })}
      >
        <SelectTrigger className="w-full sm:w-56">
          <SelectValue placeholder="Category" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">All categories</SelectItem>
          {CATEGORIES.map((c) => (
            <SelectItem key={c} value={c}>
              {CATEGORY_LABELS[c]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={value.term}
        onValueChange={(term) => term && onChange({ ...value, term })}
      >
        <SelectTrigger className="w-full sm:w-44">
          <SelectValue placeholder="Term" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">All terms</SelectItem>
          {TARGET_TERMS.map((t) => (
            <SelectItem key={t} value={t}>
              {t}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={value.sourceRepo}
        onValueChange={(sourceRepo) => sourceRepo && onChange({ ...value, sourceRepo })}
      >
        <SelectTrigger className="w-full sm:w-44">
          <SelectValue placeholder="Source repo" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ALL">All sources</SelectItem>
          {SOURCE_REPOS.map((r) => (
            <SelectItem key={r} value={r}>
              {SOURCE_REPO_LABELS[r]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import Link from "next/link";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  KANBAN_STATUSES,
  KANBAN_LABELS,
  CATEGORY_LABELS,
  type KanbanStatus,
} from "@/lib/constants";
import type { InternshipDTO } from "@/lib/types";
import { MapPin, ExternalLink } from "lucide-react";

function KanbanCard({ internship }: { internship: InternshipDTO }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: internship.id,
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`touch-none ${isDragging ? "opacity-40" : ""}`}
    >
      <Card className="cursor-grab gap-2 p-3 active:cursor-grabbing">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col">
            <span className="text-sm font-medium leading-tight">{internship.company}</span>
            <span className="text-xs text-muted-foreground leading-tight">
              {internship.role}
            </span>
          </div>
          <Link
            href={`/internships/${internship.id}`}
            onPointerDown={(e) => e.stopPropagation()}
            className="text-muted-foreground hover:text-foreground"
          >
            <ExternalLink className="size-3.5" />
          </Link>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-muted-foreground">
          <Badge variant="outline" className="text-[10px] px-1.5 py-0">
            {CATEGORY_LABELS[internship.category]}
          </Badge>
          {internship.locations[0] && (
            <span className="flex items-center gap-0.5">
              <MapPin className="size-3" />
              {internship.locations[0]}
            </span>
          )}
          {internship.sourceRepos.length > 1 && (
            <Badge variant="outline" className="text-[10px] px-1.5 py-0">
              {internship.sourceRepos.length} sources
            </Badge>
          )}
        </div>
      </Card>
    </div>
  );
}

function KanbanColumn({
  status,
  items,
}: {
  status: KanbanStatus;
  items: InternshipDTO[];
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div
      ref={setNodeRef}
      className={`flex w-72 shrink-0 flex-col gap-2 rounded-lg border bg-muted/30 p-2 ${
        isOver ? "ring-2 ring-primary" : ""
      }`}
    >
      <div className="flex items-center justify-between px-1 py-1">
        <span className="text-sm font-semibold">{KANBAN_LABELS[status]}</span>
        <Badge variant="secondary">{items.length}</Badge>
      </div>
      <div className="flex flex-1 flex-col gap-2 overflow-y-auto max-h-[calc(100vh-16rem)]">
        {items.map((i) => (
          <KanbanCard key={i.id} internship={i} />
        ))}
        {items.length === 0 && (
          <div className="rounded border border-dashed p-4 text-center text-xs text-muted-foreground">
            Drop here
          </div>
        )}
      </div>
    </div>
  );
}

export function KanbanBoard({
  internships,
  onStatusChange,
}: {
  internships: InternshipDTO[];
  onStatusChange: (internshipId: string, status: KanbanStatus) => void;
}) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const columns = useMemo(() => {
    const map: Record<string, InternshipDTO[]> = {};
    for (const s of KANBAN_STATUSES) map[s] = [];
    for (const i of internships) {
      const s = i.application?.status ?? "WISHLIST";
      (map[s] ??= []).push(i);
    }
    return map;
  }, [internships]);

  const activeItem = internships.find((i) => i.id === activeId);

  function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id as string);
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;
    const internship = internships.find((i) => i.id === active.id);
    if (!internship) return;
    const newStatus = over.id as KanbanStatus;
    const currentStatus = internship.application?.status ?? "WISHLIST";
    if (newStatus === currentStatus) return;
    onStatusChange(internship.id, newStatus);
    toast.success(`${internship.company} moved to ${KANBAN_LABELS[newStatus]}`);
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-3 overflow-x-auto pb-4">
        {KANBAN_STATUSES.map((status) => (
          <KanbanColumn key={status} status={status} items={columns[status]} />
        ))}
      </div>
      <DragOverlay>
        {activeItem ? (
          <Card className="w-64 gap-1 p-3 shadow-lg">
            <span className="text-sm font-medium">{activeItem.company}</span>
            <span className="text-xs text-muted-foreground">{activeItem.role}</span>
          </Card>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

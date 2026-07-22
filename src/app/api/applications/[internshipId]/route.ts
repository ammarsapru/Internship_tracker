import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { KANBAN_STATUSES } from "@/lib/constants";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ internshipId: string }> }
) {
  const { internshipId } = await params;
  const body = await req.json();

  if (body.status && !KANBAN_STATUSES.includes(body.status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const data: Record<string, unknown> = {};
  if (body.status !== undefined) {
    data.status = body.status;
    if (body.status === "APPLIED" && !body.appliedAt) {
      data.appliedAt = new Date();
    }
  }
  if (body.notes !== undefined) data.notes = body.notes;
  if (body.order !== undefined) data.order = body.order;
  if (body.followUpAt !== undefined)
    data.followUpAt = body.followUpAt ? new Date(body.followUpAt) : null;

  const application = await prisma.application.upsert({
    where: { internshipId },
    update: data,
    create: {
      internshipId,
      status: "WISHLIST",
      notes: null,
      order: 0,
      ...data,
    },
  });

  return NextResponse.json({ application });
}

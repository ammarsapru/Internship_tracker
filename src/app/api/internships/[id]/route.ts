import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeInternship } from "@/lib/serialize";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const row = await prisma.internship.findUnique({
    where: { id },
    include: { application: true },
  });

  if (!row) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const documents = await prisma.document.findMany({
    where: { internshipId: id },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    internship: serializeInternship(row),
    documents,
  });
}

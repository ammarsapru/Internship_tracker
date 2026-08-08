import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeSearchQuery } from "@/lib/serialize";

export async function GET() {
  const rows = await prisma.searchQuery.findMany({
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  return NextResponse.json({ searches: rows.map(serializeSearchQuery) });
}

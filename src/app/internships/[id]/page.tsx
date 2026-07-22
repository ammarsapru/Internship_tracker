import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { serializeInternship } from "@/lib/serialize";
import { InternshipDetail } from "@/components/internship-detail";

export default async function InternshipPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const row = await prisma.internship.findUnique({
    where: { id },
    include: { application: true },
  });
  if (!row) notFound();

  const documents = await prisma.document.findMany({
    where: { internshipId: id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <InternshipDetail
      internship={serializeInternship(row)}
      initialDocuments={documents.map((d) => ({
        id: d.id,
        type: d.type,
        content: d.content,
        createdAt: d.createdAt.toISOString(),
      }))}
    />
  );
}

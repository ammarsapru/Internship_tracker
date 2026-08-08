import { NextRequest, NextResponse } from "next/server";
import { parseDocumentToText } from "@/lib/parse-document";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  try {
    const text = await parseDocumentToText(file);
    if (!text) {
      return NextResponse.json(
        { error: "Couldn't extract any text from that file" },
        { status: 422 }
      );
    }
    return NextResponse.json({ text, filename: file.name });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to parse file" },
      { status: 400 }
    );
  }
}

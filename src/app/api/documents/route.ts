import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSession } from "../../../lib/auth";
import { createDocument, getDocuments } from "../../../lib/store";
import { parseDocumentPayload } from "../../../lib/validators";

export async function GET() {
  const docs = await getDocuments();
  return NextResponse.json(docs);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = parseDocumentPayload(raw);
  if (parsed.error || !parsed.data) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const created = await createDocument(parsed.data);
  revalidatePath("/");
  return NextResponse.json(created, { status: 201 });
}

import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSession } from "../../../../lib/auth";
import { deleteSpeech, updateSpeech } from "../../../../lib/store";
import { parseSpeechPayload } from "../../../../lib/validators";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PUT(req: NextRequest, context: RouteContext) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Speech ID is required." }, { status: 400 });
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = parseSpeechPayload(raw);
  if (parsed.error || !parsed.data) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const updated = await updateSpeech(id, parsed.data);
  if (!updated) {
    return NextResponse.json({ error: "Speech not found." }, { status: 404 });
  }

  revalidatePath("/");
  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, context: RouteContext) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Speech ID is required." }, { status: 400 });
  }

  const deleted = await deleteSpeech(id);
  if (!deleted) {
    return NextResponse.json({ error: "Speech not found." }, { status: 404 });
  }

  revalidatePath("/");
  return NextResponse.json({ ok: true });
}


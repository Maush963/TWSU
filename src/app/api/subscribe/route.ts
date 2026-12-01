import { NextResponse } from "next/server";
import { isSpam } from "@/lib/forms/antispam";
import { getClientKey } from "@/lib/forms/client-ip";
import { createRateLimiter } from "@/lib/forms/rate-limit";
import { MAX_BODY_BYTES, isJson, isSameOrigin } from "@/lib/forms/request-guard";
import { subscribeSchema } from "@/lib/forms/schemas";
import { getMailProvider } from "@/lib/mail";

const limiter = createRateLimiter();

export async function POST(request: Request) {
  if (!limiter.allow(getClientKey(request.headers))) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  if (!isSameOrigin(request.headers)) {
    return NextResponse.json({ ok: false }, { status: 403 });
  }
  if (!isJson(request.headers)) {
    return NextResponse.json({ ok: false }, { status: 415 });
  }

  const raw = await request.text().catch(() => "");
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ ok: false }, { status: 413 });
  }
  let body: unknown = null;
  try {
    body = JSON.parse(raw);
  } catch {
    // Se trata como cuerpo inválido más abajo.
  }
  const parsed = subscribeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  // Respuesta genérica: un envío descartado se ve igual que uno normal.
  if (isSpam(parsed.data, Date.now())) {
    return NextResponse.json({ ok: true });
  }

  const result = await getMailProvider().subscribe(parsed.data.email);
  if (!result.ok) {
    return NextResponse.json({ ok: false }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}

import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { pin?: string };
    const expectedPin =
      process.env.ADMIN_PIN || process.env.NEXT_PUBLIC_ADMIN_PIN || "123456";

    if (!body.pin || body.pin !== expectedPin) {
      return NextResponse.json(
        { ok: false, error: "PIN Admin salah." },
        { status: 401 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Permintaan tidak valid." },
      { status: 400 }
    );
  }
}

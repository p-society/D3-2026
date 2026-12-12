import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      email?: string;
      coupon?: string | null;
    };
    const email = body.email?.trim() ?? "";

    if (!email.includes("@")) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      couponApplied: body.coupon ?? null,
      message: "Merch drop alert registered.",
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }
}

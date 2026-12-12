import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      query?: string;
    };
    const name = body.name?.trim() ?? "";
    const email = body.email?.trim() ?? "";
    const query = body.query?.trim() ?? "";

    if (!name || !email.includes("@") || !query) {
      return NextResponse.json(
        { ok: false, error: "Please provide a valid name, email, and message." },
        { status: 400 }
      );
    }

    const webhookUrl = process.env.CONTACT_WEBHOOK_URL;
    if (!webhookUrl) {
      return NextResponse.json(
        { ok: false, error: "Contact delivery service is currently unavailable." },
        { status: 503 }
      );
    }

    const deliveryRes = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        email,
        query,
        receivedAt: new Date().toISOString(),
      }),
    });

    if (!deliveryRes.ok) {
      return NextResponse.json(
        { ok: false, error: "Failed to deliver message. Please try again later." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      receivedAt: new Date().toISOString(),
      message: "Transmission logged by D³ Fest HQ.",
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }
}

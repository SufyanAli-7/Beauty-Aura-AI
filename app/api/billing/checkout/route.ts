import { NextRequest, NextResponse } from "next/server";

const STRIPE_SECRET_KEY = process.env.STRIPE_TEST_SECRET_KEY || "";

export async function POST(req: NextRequest) {
  try {
    if (!STRIPE_SECRET_KEY) {
      return NextResponse.json(
        { success: false, error: "Stripe secret key is not configured." },
        { status: 500 }
      );
    }

    const body = await req.json();
    const { priceId, planKey, userId, email, origin } = body;

    if (!priceId || !userId) {
      return NextResponse.json(
        { success: false, error: "Missing required parameters: priceId or userId." },
        { status: 400 }
      );
    }

    const baseUrl = origin || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const params = new URLSearchParams();
    params.set("mode", "subscription");
    params.set("line_items[0][price]", priceId);
    params.set("line_items[0][quantity]", "1");
    params.set(
      "success_url",
      `${baseUrl}/dashboard/billing?session_id={CHECKOUT_SESSION_ID}&success=true&plan=${planKey || "basic"}`
    );
    params.set("cancel_url", `${baseUrl}/dashboard/billing?canceled=true`);
    params.set("client_reference_id", userId);
    params.set("metadata[user_id]", userId);
    params.set("metadata[plan]", planKey || "basic");
    if (email) {
      params.set("customer_email", email);
    }

    const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${STRIPE_SECRET_KEY}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });

    const sessionData = await stripeRes.json();
    if (!stripeRes.ok || !sessionData.url) {
      return NextResponse.json(
        {
          success: false,
          error: sessionData?.error?.message || "Failed to create Stripe checkout session.",
        },
        { status: stripeRes.status || 500 }
      );
    }

    return NextResponse.json({ success: true, url: sessionData.url });
  } catch (error: any) {
    console.error("Stripe Checkout API error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to initialize checkout." },
      { status: 500 }
    );
  }
}

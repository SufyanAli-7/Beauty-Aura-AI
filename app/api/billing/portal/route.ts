import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";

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
    const { userId, returnUrl } = body;

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Missing userId." },
        { status: 400 }
      );
    }

    const admin = getSupabaseAdmin();
    const { data: user } = await admin
      .from("users")
      .select("stripe_customer_id")
      .eq("id", userId)
      .maybeSingle();

    if (!user?.stripe_customer_id) {
      return NextResponse.json(
        {
          success: false,
          error:
            "No active Stripe subscription or customer record found yet. Please subscribe to a paid plan first to manage billing details.",
        },
        { status: 404 }
      );
    }

    const params = new URLSearchParams();
    params.set("customer", user.stripe_customer_id);
    params.set(
      "return_url",
      returnUrl || `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/dashboard/billing`
    );

    const stripeRes = await fetch("https://api.stripe.com/v1/billing_portal/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${STRIPE_SECRET_KEY}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });

    const portalData = await stripeRes.json();
    if (!stripeRes.ok || !portalData.url) {
      return NextResponse.json(
        {
          success: false,
          error: portalData?.error?.message || "Could not open Stripe Billing Portal.",
        },
        { status: stripeRes.status || 500 }
      );
    }

    return NextResponse.json({ success: true, url: portalData.url });
  } catch (error: any) {
    console.error("Stripe Portal API error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Unable to open Stripe Customer Portal." },
      { status: 500 }
    );
  }
}

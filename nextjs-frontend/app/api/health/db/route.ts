import { NextResponse } from "next/server";
import { createClient, createAdminDataClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const db = await createClient();
    const admin = await createAdminDataClient();
    const [publicResult, adminResult] = await Promise.all([
      db.from("videos").select("id", { count: "exact", head: true }).eq("general_audience_approved", true),
      admin.from("admin_users").select("id", { head: true, count: "exact" }),
    ]);
    if (publicResult.error || adminResult.error) {
      return NextResponse.json({ ok: false }, { status: 503 });
    }
    return NextResponse.json({ ok: true, videosVisible: publicResult.count ?? 0, hasServiceRole: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}

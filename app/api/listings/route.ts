import { NextResponse } from "next/server";
import { listingDraftSchema } from "@/lib/listing-validation";
import { getUserClient, mapDbError } from "@/lib/supabase-user";
import { getOwnAgent } from "@/lib/agent-session";

export const runtime = "nodejs";

/** GET：中介自己的房源列表（后台用）；POST：建草稿 */
export async function GET(req: Request) {
  const s = await getUserClient(req);
  if (!s.ok) return NextResponse.json({ ok: false, error: s.error }, { status: s.status });
  const { data, error } = await s.supabase
    .from("listings")
    .select("id, status, purpose, property_type, title_zh, title_en, title_ms, price_rm, city, state, view_count, inquiry_count, updated_at")
    .order("updated_at", { ascending: false })
    .limit(500);
  if (error) return NextResponse.json({ ok: false, ...mapDbError(error.message) }, { status: 500 });
  return NextResponse.json({ ok: true, listings: data });
}

export async function POST(req: Request) {
  const s = await getUserClient(req);
  if (!s.ok) return NextResponse.json({ ok: false, error: s.error }, { status: s.status });
  const parsed = listingDraftSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((i) => String(i.path[0])))];
    return NextResponse.json({ ok: false, error: "invalid", fields }, { status: 400 });
  }
  const agent = await getOwnAgent(s.supabase, s.userId);
  if (!agent) return NextResponse.json({ ok: false, error: "no_agent_profile" }, { status: 403 });

  const { data, error } = await s.supabase
    .from("listings")
    .insert({ ...parsed.data, agent_id: agent.id, status: "draft" })
    .select("id")
    .single();
  if (error || !data) {
    const e = mapDbError(error?.message);
    return NextResponse.json({ ok: false, error: e.error }, { status: e.status });
  }
  return NextResponse.json({ ok: true, id: data.id }, { status: 201 });
}

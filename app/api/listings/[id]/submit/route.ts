import { NextResponse } from "next/server";
import { z } from "zod";
import { getUserClient, mapDbError } from "@/lib/supabase-user";
import { getOwnAgent } from "@/lib/agent-session";

export const runtime = "nodejs";
type Ctx = { params: Promise<{ id: string }> };

/**
 * 提交审核：draft / rejected → pending。
 * 检查由数据库负责：002 guard_listing_write（已核实、E 号、写入 REN/E 号）+ 003 guard_listing_quota（配额）。
 * 这里先做友好检查，给前端清楚的错误代码。
 */
export async function POST(req: Request, { params }: Ctx) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  const s = await getUserClient(req);
  if (!s.ok) return NextResponse.json({ ok: false, error: s.error }, { status: s.status });
  const agent = await getOwnAgent(s.supabase, s.userId);
  if (!agent) return NextResponse.json({ ok: false, error: "no_agent_profile" }, { status: 403 });
  if (agent.status !== "verified") return NextResponse.json({ ok: false, error: "agent_not_verified" }, { status: 403 });
  if (!agent.agency_e_no) return NextResponse.json({ ok: false, error: "agency_e_no_required" }, { status: 403 });

  const { data: cur } = await s.supabase.from("listings").select("id, status").eq("id", id).maybeSingle();
  if (!cur) return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  if (!["draft", "rejected"].includes(cur.status)) return NextResponse.json({ ok: false, error: "not_submittable" }, { status: 409 });

  const { count } = await s.supabase.from("listing_photos").select("id", { count: "exact", head: true }).eq("listing_id", id);
  if (!count) return NextResponse.json({ ok: false, error: "photo_required" }, { status: 400 });

  const { error } = await s.supabase.from("listings").update({ status: "pending" }).eq("id", id);
  if (error) {
    const e = mapDbError(error.message);
    return NextResponse.json({ ok: false, error: e.error }, { status: e.status });
  }
  return NextResponse.json({ ok: true, status: "pending" });
}

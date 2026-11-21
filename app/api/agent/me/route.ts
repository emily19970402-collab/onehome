import { NextResponse } from "next/server";
import { getUserClient } from "@/lib/supabase-user";

export const runtime = "nodejs";

/** 登录中介的资料、核实状态与已上传证件（RLS 只让他看到自己） */
export async function GET(req: Request) {
  const s = await getUserClient(req);
  if (!s.ok) return NextResponse.json({ ok: false, error: s.error }, { status: s.status });
  const { data: agent } = await s.supabase
    .from("agents")
    .select("id, name, reg_type, reg_no, agency, agency_e_no, status, review_note, referral_code, locale")
    .eq("user_id", s.userId)
    .maybeSingle();
  if (!agent) return NextResponse.json({ ok: false, error: "no_agent_profile" }, { status: 403 });
  const { data: docs } = await s.supabase
    .from("agent_documents")
    .select("id, kind, created_at")
    .eq("agent_id", agent.id)
    .order("created_at", { ascending: false });
  return NextResponse.json({ ok: true, agent, documents: docs ?? [] });
}

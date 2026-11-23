import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";

export const runtime = "nodejs";

const STATUSES = ["pending", "verified", "rejected", "expired", "suspended"];

/** 管理员：中介列表。默认只看待核实，按提交时间（旧的先审）。?status=all 看全部。 */
export async function GET(req: Request) {
  const a = await requireAdmin(req);
  if (!a.ok) return NextResponse.json({ ok: false, error: a.error }, { status: a.status });
  const status = new URL(req.url).searchParams.get("status") ?? "pending";
  let q = a.admin
    .from("agents")
    .select("id, name, reg_type, reg_no, agency, agency_e_no, status, created_at, is_test, agent_documents(count)")
    .order("created_at", { ascending: true })
    .limit(200);
  if (status !== "all") {
    if (!STATUSES.includes(status)) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
    q = q.eq("status", status);
  }
  const { data, error } = await q;
  if (error) {
    console.error("admin agents list failed", error.message);
    return NextResponse.json({ ok: false, error: "generic" }, { status: 500 });
  }
  const agents = (data ?? []).map((r) => {
    const { agent_documents, ...rest } = r as typeof r & { agent_documents: { count: number }[] };
    return { ...rest, doc_count: agent_documents?.[0]?.count ?? 0 };
  });
  return NextResponse.json({ ok: true, agents });
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin";

export const runtime = "nodejs";

const SIGNED_URL_SECONDS = 60; // 证件预览链接 60 秒后失效，不公开

type Ctx = { params: Promise<{ id: string }> };

/** 管理员：一位中介的完整资料、证件（短期 signed URL）和审核记录 */
export async function GET(req: Request, { params }: Ctx) {
  const a = await requireAdmin(req);
  if (!a.ok) return NextResponse.json({ ok: false, error: a.error }, { status: a.status });
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });

  const { data: agent } = await a.admin
    .from("agents")
    .select("id, name, email, reg_type, reg_no, reg_expiry, agency, agency_e_no, whatsapp, area, status, verified_at, review_note, created_at, is_test")
    .eq("id", id)
    .maybeSingle();
  if (!agent) return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });

  const [{ data: docs }, { data: reviews }] = await Promise.all([
    a.admin.from("agent_documents").select("id, kind, path, created_at").eq("agent_id", id).order("created_at", { ascending: false }),
    a.admin.from("agent_reviews")
      .select("id, decision, lppeh_found, name_match, agency_match, reg_expiry, note, created_at")
      .eq("agent_id", id).order("created_at", { ascending: false }).limit(20),
  ]);

  const documents = await Promise.all(
    (docs ?? []).map(async (d) => {
      const { data: signed } = await a.admin.storage.from("agent-docs").createSignedUrl(d.path as string, SIGNED_URL_SECONDS);
      return { id: d.id, kind: d.kind, created_at: d.created_at, url: signed?.signedUrl ?? null, isPdf: String(d.path).endsWith(".pdf") };
    }),
  );
  return NextResponse.json({ ok: true, agent, documents, reviews: reviews ?? [] });
}

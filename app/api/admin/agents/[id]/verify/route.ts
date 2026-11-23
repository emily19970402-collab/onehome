import { NextResponse } from "next/server";
import { z } from "zod";
import { REVIEW_DECISIONS, requireAdmin } from "@/lib/admin";

export const runtime = "nodejs";

const schema = z.object({
  decision: z.enum(REVIEW_DECISIONS),
  lppehFound: z.boolean().default(false),
  nameMatch: z.boolean().default(false),
  agencyMatch: z.boolean().default(false),
  regExpiry: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  note: z.string().trim().max(1000).optional().default(""),
});

const DB_ERRORS = ["not_admin", "checklist_incomplete", "registration_expired", "expiry_required", "note_required", "agent_not_found"];

type Ctx = { params: Promise<{ id: string }> };

/**
 * 管理员审核中介：通过 / 拒绝 / 注册过期 / 停用。
 * 规则在数据库 review_agent()（004）里再检查一次：通过要三项核对都勾并填到期日、拒绝和停用要写说明。
 */
export async function POST(req: Request, { params }: Ctx) {
  const a = await requireAdmin(req);
  if (!a.ok) return NextResponse.json({ ok: false, error: a.error }, { status: a.status });
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  const d = parsed.data;

  const { error } = await a.admin.rpc("review_agent", {
    p_agent: id,
    p_reviewer: a.userId,
    p_decision: d.decision,
    p_lppeh_found: d.lppehFound,
    p_name_match: d.nameMatch,
    p_agency_match: d.agencyMatch,
    p_reg_expiry: d.regExpiry ?? null,
    p_note: d.note,
  });
  if (error) {
    const code = DB_ERRORS.find((c) => error.message.includes(c));
    if (code) return NextResponse.json({ ok: false, error: code }, { status: code === "agent_not_found" ? 404 : code === "not_admin" ? 403 : 422 });
    console.error("review_agent failed", error.message);
    return NextResponse.json({ ok: false, error: "generic" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { agentRegisterSchema } from "@/lib/agent-validation";
import { getServiceClient } from "@/lib/supabase";

export const runtime = "nodejs";

/**
 * 中介注册：建 Supabase Auth 账户（会寄确认电邮）+ agents 记录（status = pending）。
 * 未核实的中介可以存草稿，但数据库触发器不让他们提交或上线房源（002 guard_listing_write）。
 */
export async function POST(req: Request) {
  const parsed = agentRegisterSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((i) => String(i.path[0])))];
    return NextResponse.json({ ok: false, error: "invalid", fields }, { status: 400 });
  }
  const d = parsed.data;
  if (d.website) return NextResponse.json({ ok: true });

  const admin = getServiceClient();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!admin || !url || !anonKey) return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });

  const { data: existing } = await admin.from("agents").select("id").eq("reg_no", d.regNo).maybeSingle();
  if (existing) return NextResponse.json({ ok: false, error: "duplicate" }, { status: 409 });

  const origin = req.headers.get("origin") ?? "";
  const pub = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: signUp, error: signUpError } = await pub.auth.signUp({
    email: d.email,
    password: d.password,
    options: { emailRedirectTo: origin ? `${origin}/${d.locale}/agent/register?confirmed=1` : undefined },
  });
  if (signUpError || !signUp.user) {
    const msg = signUpError?.message ?? "";
    if (/registered|exists/i.test(msg)) return NextResponse.json({ ok: false, error: "duplicate" }, { status: 409 });
    if (/rate/i.test(msg)) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
    console.error("agent signUp failed", msg);
    return NextResponse.json({ ok: false, error: "generic" }, { status: 500 });
  }
  // Supabase 对已注册电邮会返回没有 identities 的假用户
  if (signUp.user.identities && signUp.user.identities.length === 0) {
    return NextResponse.json({ ok: false, error: "duplicate" }, { status: 409 });
  }

  const [{ data: prereg }, { data: referrer }] = await Promise.all([
    admin.from("preregistrations").select("id").eq("reg_no", d.regNo).maybeSingle(),
    d.refCode
      ? admin.from("agents").select("id").eq("referral_code", d.refCode.toUpperCase()).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const { data: agent, error } = await admin
    .from("agents")
    .insert({
      user_id: signUp.user.id,
      email: d.email,
      name: d.name,
      reg_type: d.regType,
      reg_no: d.regNo,
      agency: d.agency,
      agency_e_no: d.agencyENo || null,
      whatsapp: d.whatsapp,
      area: d.area,
      locale: d.locale,
      preregistration_id: prereg?.id ?? null,
      referred_by: referrer?.id ?? null,
    })
    .select("id")
    .single();

  if (error || !agent) {
    await admin.auth.admin.deleteUser(signUp.user.id).catch(() => undefined);
    if (error?.code === "23505") return NextResponse.json({ ok: false, error: "duplicate" }, { status: 409 });
    console.error("agent insert failed", error?.message);
    return NextResponse.json({ ok: false, error: "generic" }, { status: 500 });
  }
  if (referrer?.id) {
    await admin.from("referrals").insert({ referrer_id: referrer.id, referee_id: agent.id });
  }
  return NextResponse.json({ ok: true });
}

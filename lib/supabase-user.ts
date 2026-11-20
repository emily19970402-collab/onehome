import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * 用中介本人的登录身份访问数据库（RLS 生效），不用 service role。
 * 前端在请求头带 Authorization: Bearer <access_token>（Supabase Auth 登录后取得）。
 */
export async function getUserClient(req: Request): Promise<
  { ok: true; supabase: SupabaseClient; userId: string } | { ok: false; status: number; error: string }
> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return { ok: false, status: 503, error: "not_configured" };
  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!token) return { ok: false, status: 401, error: "unauthorized" };
  const supabase = createClient(url, anon, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) return { ok: false, status: 401, error: "unauthorized" };
  return { ok: true, supabase, userId: data.user.id };
}

/** 把数据库触发器的错误转成前端看得懂的代码 */
export function mapDbError(message: string | undefined): { status: number; error: string } {
  const m = message ?? "";
  for (const code of ["agent_not_verified", "agency_e_no_required", "listing_quota_exceeded", "too_many_photos", "only_admin_can_publish", "listing_protected_fields"]) {
    if (m.includes(code)) return { status: code === "listing_quota_exceeded" ? 409 : 403, error: code };
  }
  if (m.includes("listings_has_title")) return { status: 400, error: "title_required" };
  return { status: 500, error: "generic" };
}

import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getUserClient } from "./supabase-user";
import { getServiceClient } from "./supabase";

/**
 * 管理员接口共用：先用登录身份确认是谁，再查 admin_users 名单（004）。
 * 通过后才给 service role client，用来读私有证件和调用 review_agent()。
 */
export async function requireAdmin(req: Request): Promise<
  { ok: true; admin: SupabaseClient; userId: string } | { ok: false; status: number; error: string }
> {
  const s = await getUserClient(req);
  if (!s.ok) return s;
  const admin = getServiceClient();
  if (!admin) return { ok: false, status: 503, error: "not_configured" };
  const { data, error } = await admin.rpc("is_admin", { p_user: s.userId });
  if (error || data !== true) return { ok: false, status: 403, error: "forbidden" };
  return { ok: true, admin, userId: s.userId };
}

export const REVIEW_DECISIONS = ["verified", "rejected", "expired", "suspended"] as const;
export type ReviewDecision = (typeof REVIEW_DECISIONS)[number];

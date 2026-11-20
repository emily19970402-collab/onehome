import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

/** 取登录中介自己的 agents 记录（RLS 只让他看到自己） */
export async function getOwnAgent(supabase: SupabaseClient, userId: string) {
  const { data } = await supabase
    .from("agents")
    .select("id, status, reg_no, agency_e_no")
    .eq("user_id", userId)
    .maybeSingle();
  return data as { id: string; status: string; reg_no: string; agency_e_no: string | null } | null;
}

"use client";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/** 浏览器端 Supabase（只用 anon key + 中介本人登录）。登录状态由 supabase-js 存在浏览器。 */
let client: SupabaseClient | null | undefined;
export function getBrowserClient(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  client = url && anon ? createClient(url, anon) : null;
  return client;
}

/** 带登录凭证调用自己的 API（/api/listings、/api/agent/*） */
export async function authedFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const sb = getBrowserClient();
  const token = sb ? (await sb.auth.getSession()).data.session?.access_token : undefined;
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  return fetch(path, { ...init, headers });
}

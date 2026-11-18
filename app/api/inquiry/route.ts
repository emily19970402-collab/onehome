import { NextResponse } from "next/server";
import { z } from "zod";
import { getServiceClient } from "@/lib/supabase";
import { clientIp, hashIp } from "@/lib/iphash";

export const runtime = "nodejs";

const schema = z.object({ listingId: z.string().uuid(), channel: z.enum(["whatsapp", "call", "form"]).default("whatsapp") });
const MAX_PER_LISTING_PER_HOUR = 3; // 同一访客对同一房源，一小时内最多记 3 次

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  const supabase = getServiceClient();
  if (!supabase) return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });

  const ipHash = hashIp(clientIp(req));
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count } = await supabase
    .from("inquiries")
    .select("id", { count: "exact", head: true })
    .eq("listing_id", parsed.data.listingId)
    .eq("ip_hash", ipHash)
    .gte("created_at", since);
  if ((count ?? 0) >= MAX_PER_LISTING_PER_HOUR) return NextResponse.json({ ok: true, counted: false });

  const { data, error } = await supabase.rpc("record_inquiry", {
    p_listing: parsed.data.listingId,
    p_channel: parsed.data.channel,
    p_ip_hash: ipHash,
  });
  if (error) {
    console.error("record_inquiry failed", error.message);
    return NextResponse.json({ ok: false, error: "generic" }, { status: 500 });
  }
  return NextResponse.json({ ok: true, counted: data === true });
}

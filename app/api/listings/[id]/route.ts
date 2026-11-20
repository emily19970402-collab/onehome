import { NextResponse } from "next/server";
import { z } from "zod";
import { isOwnPhotoPath, listingPatchSchema, MAX_PHOTOS } from "@/lib/listing-validation";
import { getUserClient, mapDbError } from "@/lib/supabase-user";
import { getOwnAgent } from "@/lib/agent-session";

export const runtime = "nodejs";
type Ctx = { params: Promise<{ id: string }> };

const photosSchema = z.array(z.string().max(200)).max(MAX_PHOTOS);

/** GET：读自己的一条房源（含照片）；PATCH：改草稿或退回的房源，可同时送 photos 排序 */
export async function GET(req: Request, { params }: Ctx) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  const s = await getUserClient(req);
  if (!s.ok) return NextResponse.json({ ok: false, error: s.error }, { status: s.status });
  const { data } = await s.supabase.from("listings").select("*, listing_photos(id, path, sort)").eq("id", id).maybeSingle();
  if (!data) return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  return NextResponse.json({ ok: true, listing: data });
}

export async function PATCH(req: Request, { params }: Ctx) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  const s = await getUserClient(req);
  if (!s.ok) return NextResponse.json({ ok: false, error: s.error }, { status: s.status });
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  const { photos, ...rest } = body;
  const parsed = listingPatchSchema.safeParse(rest);
  if (!parsed.success) {
    const fields = [...new Set(parsed.error.issues.map((i) => String(i.path[0])))];
    return NextResponse.json({ ok: false, error: "invalid", fields }, { status: 400 });
  }
  const agent = await getOwnAgent(s.supabase, s.userId);
  if (!agent) return NextResponse.json({ ok: false, error: "no_agent_profile" }, { status: 403 });

  const { data: cur } = await s.supabase.from("listings").select("id, status").eq("id", id).maybeSingle();
  if (!cur) return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  // 上线中的房源改了内容要重新审核：退回草稿，由中介再提交
  const nextStatus = cur.status === "draft" || cur.status === "rejected" ? cur.status : "draft";
  if (!["draft", "rejected", "active", "pending"].includes(cur.status)) {
    return NextResponse.json({ ok: false, error: "not_editable" }, { status: 409 });
  }

  const { error } = await s.supabase.from("listings").update({ ...parsed.data, status: nextStatus }).eq("id", id);
  if (error) {
    const e = mapDbError(error.message);
    return NextResponse.json({ ok: false, error: e.error }, { status: e.status });
  }

  if (photos !== undefined) {
    const list = photosSchema.safeParse(photos);
    if (!list.success || !list.data.every((p) => isOwnPhotoPath(p, agent.id, id))) {
      return NextResponse.json({ ok: false, error: "invalid_photos" }, { status: 400 });
    }
    await s.supabase.from("listing_photos").delete().eq("listing_id", id);
    if (list.data.length) {
      const { error: pe } = await s.supabase
        .from("listing_photos")
        .insert(list.data.map((path, sort) => ({ listing_id: id, path, sort })));
      if (pe) {
        const e = mapDbError(pe.message);
        return NextResponse.json({ ok: false, error: e.error }, { status: e.status });
      }
    }
  }
  return NextResponse.json({ ok: true, status: nextStatus });
}

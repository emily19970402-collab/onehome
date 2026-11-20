import { NextResponse } from "next/server";
import { z } from "zod";
import { getUserClient } from "@/lib/supabase-user";

export const runtime = "nodejs";
type Ctx = { params: Promise<{ id: string; photoId: string }> };

/** 删除一张照片：数据库记录 + Storage 文件（RLS 与 Storage policy 只允许删自己的） */
export async function DELETE(req: Request, { params }: Ctx) {
  const { id, photoId } = await params;
  const uuid = z.string().uuid();
  if (!uuid.safeParse(id).success || !uuid.safeParse(photoId).success) {
    return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  }
  const s = await getUserClient(req);
  if (!s.ok) return NextResponse.json({ ok: false, error: s.error }, { status: s.status });
  const { data: photo } = await s.supabase
    .from("listing_photos").select("id, path").eq("id", photoId).eq("listing_id", id).maybeSingle();
  if (!photo) return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  await s.supabase.storage.from("listing-photos").remove([photo.path as string]);
  const { error } = await s.supabase.from("listing_photos").delete().eq("id", photoId);
  if (error) return NextResponse.json({ ok: false, error: "generic" }, { status: 500 });
  return NextResponse.json({ ok: true });
}

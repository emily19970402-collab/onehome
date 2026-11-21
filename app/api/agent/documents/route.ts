import { NextResponse } from "next/server";
import { z } from "zod";
import { getUserClient } from "@/lib/supabase-user";
import { DOC_KINDS, isOwnDocPath } from "@/lib/agent-docs";

export const runtime = "nodejs";

const schema = z.object({ kind: z.enum(DOC_KINDS), path: z.string().max(200) });

/**
 * 登记一份已上传到 agent-docs（私有 bucket）的证件。
 * 文件由浏览器直接用中介本人身份上传（Storage policy 只允许写自己的文件夹），这里只核对路径并写记录。
 */
export async function POST(req: Request) {
  const s = await getUserClient(req);
  if (!s.ok) return NextResponse.json({ ok: false, error: s.error }, { status: s.status });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  const { data: agent } = await s.supabase.from("agents").select("id, status").eq("user_id", s.userId).maybeSingle();
  if (!agent) return NextResponse.json({ ok: false, error: "no_agent_profile" }, { status: 403 });
  if (!isOwnDocPath(parsed.data.path, agent.id as string)) {
    return NextResponse.json({ ok: false, error: "invalid_path" }, { status: 400 });
  }
  // 确认文件真的在 Storage 里（防止只登记不存在的路径）
  const folder = agent.id as string;
  const name = parsed.data.path.slice(folder.length + 1);
  const { data: files } = await s.supabase.storage.from("agent-docs").list(folder, { search: name, limit: 1 });
  if (!files?.some((f) => f.name === name)) return NextResponse.json({ ok: false, error: "file_missing" }, { status: 400 });

  const { count } = await s.supabase.from("agent_documents").select("id", { count: "exact", head: true }).eq("agent_id", agent.id);
  if ((count ?? 0) >= 10) return NextResponse.json({ ok: false, error: "too_many" }, { status: 409 });

  const { error } = await s.supabase.from("agent_documents").insert({ agent_id: agent.id, kind: parsed.data.kind, path: parsed.data.path });
  if (error) {
    console.error("agent_documents insert failed", error.message);
    return NextResponse.json({ ok: false, error: "generic" }, { status: 500 });
  }
  return NextResponse.json({ ok: true }, { status: 201 });
}

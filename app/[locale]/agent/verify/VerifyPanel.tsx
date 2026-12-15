"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import type { AgentDict } from "@/lib/agent-i18n";
import { authedFetch, getBrowserClient } from "@/lib/supabase-browser";
import { DOC_KINDS, DOC_MAX_BYTES, DOC_TYPES, type DocKind } from "@/lib/agent-docs";

type Me = {
  agent: { id: string; name: string; reg_type: string; reg_no: string; agency: string; status: string; review_note: string | null };
  documents: { id: string; kind: DocKind; created_at: string }[];
};

export function VerifyPanel({ locale, t }: { locale: Locale; t: AgentDict["verify"] }) {
  const [me, setMe] = useState<Me | null>(null);
  const [state, setState] = useState<"loading" | "login" | "notAgent" | "ready">("loading");
  const [kind, setKind] = useState<DocKind>("ren_card");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(async () => {
    const res = await authedFetch("/api/agent/me");
    if (res.status === 401) return setState("login");
    // 已登录，但这个账户没有中介资料（例如管理员账户）
    if (res.status === 403) return setState("notAgent");
    const json = await res.json().catch(() => null);
    if (json?.ok) {
      setMe(json as Me);
      setState("ready");
    } else setState("login");
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function onUpload(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (!me) return;
    if (!file) return setMsg({ ok: false, text: t.errors.no_file });
    const ext = DOC_TYPES[file.type];
    if (!ext) return setMsg({ ok: false, text: t.errors.bad_type });
    if (file.size > DOC_MAX_BYTES) return setMsg({ ok: false, text: t.errors.too_big });
    const sb = getBrowserClient();
    if (!sb) return setMsg({ ok: false, text: t.errors.generic });
    setBusy(true);
    const path = `${me.agent.id}/${kind}-${Date.now()}.${ext}`;
    const up = await sb.storage.from("agent-docs").upload(path, file, { contentType: file.type, upsert: false });
    const ok = !up.error && (await authedFetch("/api/agent/documents", { method: "POST", body: JSON.stringify({ kind, path }) })).ok;
    setBusy(false);
    setMsg(ok ? { ok: true, text: t.uploaded } : { ok: false, text: t.errors.generic });
    if (ok) {
      setFile(null);
      void load();
    }
  }

  async function onLogout() {
    await getBrowserClient()?.auth.signOut();
    window.location.href = `/${locale}/agent/login`;
  }

  if (state === "loading") return <p className="muted">{t.loading}</p>;
  if (state === "notAgent") {
    return (
      <div className="card" style={{ display: "grid", gap: 8 }}>
        <p>{t.notAgent}</p>
        <p><Link href={`/${locale}/agent/register`}>{t.registerLink}</Link> · <Link href={`/${locale}/admin/agents`}>{t.adminLink}</Link></p>
        <button type="button" className="linkbtn" onClick={onLogout}>{t.logout}</button>
      </div>
    );
  }
  if (state === "login" || !me) {
    return <p>{t.needLogin} <Link href={`/${locale}/agent/login`}>→</Link></p>;
  }
  const st = me.agent.status;
  return (
    <div style={{ display: "grid", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <h1 style={{ margin: 0 }}>{t.title}</h1>
        <button type="button" className="linkbtn" onClick={onLogout}>{t.logout}</button>
      </div>
      <div className="card">
        <p><strong>{me.agent.name}</strong> · {me.agent.reg_no} · {me.agent.agency}</p>
        <p>
          <span className={`tag${st === "verified" ? " tag-ok" : ""}`}>{t.status[st] ?? st}</span>
        </p>
        <p className="muted small">{t.statusHint[st]}</p>
        {me.agent.review_note && st !== "verified" && <p className="notice">{me.agent.review_note}</p>}
      </div>
      {st !== "verified" && st !== "suspended" && (
        <form className="card form" onSubmit={onUpload}>
          <h2 style={{ marginTop: 0 }}>{t.uploadTitle}</h2>
          <p className="muted small">{t.uploadHint}</p>
          <label className="field">
            <span>{t.kindLabel}</span>
            <select value={kind} onChange={(e) => setKind(e.target.value as DocKind)}>
              {DOC_KINDS.map((k) => <option key={k} value={k}>{t.kind[k]}</option>)}
            </select>
          </label>
          <label className="field">
            <span>{t.choose}</span>
            <input type="file" accept={Object.keys(DOC_TYPES).join(",")} onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          </label>
          {msg && <p className={msg.ok ? "notice" : "error"} role="status">{msg.text}</p>}
          <button className="btn" type="submit" disabled={busy}>{busy ? t.uploading : t.upload}</button>
        </form>
      )}
      <section>
        <h2>{t.docs}</h2>
        {me.documents.length === 0 ? <p className="muted">{t.none}</p> : (
          <ul>
            {me.documents.map((d) => (
              <li key={d.id}>{t.kind[d.kind]} · {new Date(d.created_at).toLocaleString(locale === "zh" ? "zh-MY" : locale === "ms" ? "ms-MY" : "en-MY")}</li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

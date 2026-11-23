"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import { authedFetch } from "@/lib/supabase-browser";

type Row = { id: string; name: string; reg_type: string; reg_no: string; agency: string; agency_e_no: string | null; status: string; created_at: string; is_test: boolean; doc_count: number };
type Detail = {
  agent: Row & { email: string | null; reg_expiry: string | null; whatsapp: string; area: string; review_note: string | null };
  documents: { id: string; kind: string; created_at: string; url: string | null; isPdf: boolean }[];
  reviews: { id: string; decision: string; lppeh_found: boolean; name_match: boolean; agency_match: boolean; reg_expiry: string | null; note: string | null; created_at: string }[];
};

const STATUS: Record<string, string> = { pending: "待核实", verified: "已核实", rejected: "未通过", expired: "注册过期", suspended: "已停用", all: "全部" };
const KIND: Record<string, string> = { ren_card: "REN / REA / PEA 卡", agency_letter: "公司证明信", other: "其他" };
const ERR: Record<string, string> = {
  forbidden: "你的账户不在管理员名单里。", unauthorized: "请先登录。", checklist_incomplete: "三项核对都勾上才能通过。",
  registration_expired: "注册到期日已过，不能通过。", expiry_required: "通过前要填 LPPEH 上的注册到期日。", note_required: "拒绝或停用要写说明（中介会看到）。", generic: "出了点问题，请再试。",
};
const LPPEH = "https://lppeh.gov.my/"; // 按 t004：在 LPPEH 网站人工查注册号（公开查询页网址上线前由老板确认后替换）

const fmt = (s: string) => new Date(s).toLocaleString("zh-MY");

export function AdminAgents({ locale }: { locale: Locale }) {
  const [filter, setFilter] = useState("pending");
  const [rows, setRows] = useState<Row[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setErr(null);
    const res = await authedFetch(`/api/admin/agents?status=${filter}`);
    const json = await res.json().catch(() => ({}));
    if (!json.ok) return setErr(ERR[json.error] ?? ERR.generic);
    setRows(json.agents);
  }, [filter]);

  useEffect(() => { void load(); }, [load]);

  if (err) return <p className="error">{err} <Link href={`/${locale}/agent/login`}>登录</Link></p>;
  if (openId) return <Review id={openId} onDone={() => { setOpenId(null); void load(); }} />;

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <h1 style={{ margin: 0 }}>中介核实</h1>
      <div className="seg" role="tablist">
        {["pending", "verified", "rejected", "suspended", "all"].map((s) => (
          <label key={s}><input type="radio" checked={filter === s} onChange={() => setFilter(s)} />{STATUS[s]}</label>
        ))}
      </div>
      {!rows ? <p className="muted">载入中…</p> : rows.length === 0 ? <p className="muted">没有资料。</p> : (
        <div style={{ display: "grid", gap: 8 }}>
          {rows.map((r) => (
            <button key={r.id} type="button" className="card" style={{ textAlign: "left", cursor: "pointer" }} onClick={() => setOpenId(r.id)}>
              <strong>{r.name}</strong> {r.is_test && <span className="tag">测试</span>} <span className={`tag${r.status === "verified" ? " tag-ok" : ""}`}>{STATUS[r.status]}</span>
              <div className="small muted">{r.reg_no} · {r.agency} · E 号 {r.agency_e_no ?? "未填"} · 证件 {r.doc_count} 份 · {fmt(r.created_at)}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Review({ id, onDone }: { id: string; onDone: () => void }) {
  const [d, setD] = useState<Detail | null>(null);
  const [check, setCheck] = useState({ lppehFound: false, nameMatch: false, agencyMatch: false });
  const [regExpiry, setRegExpiry] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    const json = await (await authedFetch(`/api/admin/agents/${id}`)).json().catch(() => ({}));
    if (json.ok) {
      setD(json);
      setRegExpiry(json.agent.reg_expiry ?? "");
    } else setMsg(ERR[json.error] ?? ERR.generic);
  }, [id]);
  useEffect(() => { void load(); }, [load]);

  async function decide(decision: "verified" | "rejected" | "expired" | "suspended") {
    if (decision !== "verified" && !confirm(`确定设为「${STATUS[decision]}」？`)) return;
    setBusy(true);
    setMsg(null);
    const res = await authedFetch(`/api/admin/agents/${id}/verify`, {
      method: "POST", body: JSON.stringify({ decision, ...check, regExpiry: regExpiry || null, note }),
    });
    const json = await res.json().catch(() => ({}));
    setBusy(false);
    if (json.ok) return onDone();
    setMsg(ERR[json.error] ?? ERR.generic);
  }

  if (!d) return <p className="muted">{msg ?? "载入中…"}</p>;
  const a = d.agent;
  const box = (k: keyof typeof check, label: string) => (
    <label className="check"><input type="checkbox" checked={check[k]} onChange={(e) => setCheck({ ...check, [k]: e.target.checked })} /><span>{label}</span></label>
  );
  return (
    <div style={{ display: "grid", gap: 16 }}>
      <button type="button" className="linkbtn" onClick={onDone}>← 返回列表</button>
      <h1 style={{ margin: 0 }}>{a.name} <span className="tag">{STATUS[a.status]}</span></h1>
      <div className="card small">
        {a.reg_type} {a.reg_no} · {a.agency} · E 号 {a.agency_e_no ?? "未填"}<br />
        电邮 {a.email ?? "–"} · WhatsApp {a.whatsapp} · 注册于 {fmt(a.created_at)}
      </div>
      <section>
        <h2>证件（链接 60 秒后失效，重新打开本页可再看）</h2>
        {d.documents.length === 0 ? <p className="muted">中介还没上传证件。</p> : (
          <div className="cards">
            {d.documents.map((doc) => (
              <div key={doc.id} className="card">
                <div className="small muted">{KIND[doc.kind] ?? doc.kind} · {fmt(doc.created_at)}</div>
                {!doc.url ? <p className="error">无法载入</p> : doc.isPdf
                  ? <a href={doc.url} target="_blank" rel="noopener noreferrer">打开 PDF</a>
                  // eslint-disable-next-line @next/next/no-img-element
                  : <img src={doc.url} alt={KIND[doc.kind]} style={{ width: "100%", borderRadius: 8 }} />}
              </div>
            ))}
          </div>
        )}
      </section>
      <section className="card form">
        <h2 style={{ marginTop: 0 }}>LPPEH 核对清单</h2>
        <p className="small"><a href={LPPEH} target="_blank" rel="noopener noreferrer">打开 LPPEH 查询</a>，输入 {a.reg_no} 后逐项核对：</p>
        {box("lppehFound", "LPPEH 查得到这个注册号，状态有效")}
        {box("nameMatch", `姓名与 LPPEH 记录一致（${a.name}）`)}
        {box("agencyMatch", `所属公司与 LPPEH 记录一致（${a.agency}）`)}
        <label className="field"><span>注册到期日（通过时必填）</span><input type="date" value={regExpiry} onChange={(e) => setRegExpiry(e.target.value)} /></label>
        <label className="field"><span>审核说明（拒绝 / 停用必填，中介会看到）</span><textarea rows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} /></label>
        {msg && <p className="error" role="alert">{msg}</p>}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="btn" type="button" disabled={busy} onClick={() => decide("verified")}>通过</button>
          <button className="btn" type="button" disabled={busy} onClick={() => decide("rejected")}>拒绝</button>
          <button className="btn" type="button" disabled={busy} onClick={() => decide("expired")}>注册过期</button>
          <button className="btn" type="button" disabled={busy} onClick={() => decide("suspended")}>停用</button>
        </div>
      </section>
      {d.reviews.length > 0 && (
        <section>
          <h2>审核记录</h2>
          <ul className="small">
            {d.reviews.map((r) => (
              <li key={r.id}>{fmt(r.created_at)} · {STATUS[r.decision]} · LPPEH {r.lppeh_found ? "✓" : "✗"} 姓名 {r.name_match ? "✓" : "✗"} 公司 {r.agency_match ? "✓" : "✗"}{r.note ? ` · ${r.note}` : ""}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

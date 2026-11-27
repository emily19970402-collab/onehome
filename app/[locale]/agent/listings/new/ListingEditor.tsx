"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { locales, type Locale } from "@/lib/i18n";
import type { EditorDict } from "@/lib/listing-editor-i18n";
import { LISTING_PROPERTY_TYPES, LISTING_STATES, MAX_PHOTOS } from "@/lib/listing-validation";
import { authedFetch, getBrowserClient } from "@/lib/supabase-browser";
import { compressPhoto, isAcceptedPhoto } from "@/lib/compress-photo";

type Labels = { types: Record<string, string>; states: Record<string, string>; tenure: Record<string, string>; furnishing: Record<string, string> };
type Agent = { id: string; status: string; reg_no: string; agency_e_no: string | null };
/** 一张照片：已上传的有 path；新选的有 file + 本地预览 */
type Photo = { key: string; path?: string; file?: File; preview: string };

const PHOTO_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/webp": "webp" };

const EMPTY: Record<string, string> = {
  purpose: "sale", market: "subsale", property_type: "condo", source_locale: "zh",
  title_zh: "", title_en: "", title_ms: "", description_zh: "", description_en: "", description_ms: "",
  price_rm: "", state: "kl", city: "", project_name: "", bedrooms: "", bathrooms: "", built_up_sqft: "", land_sqft: "", tenure: "", furnishing: "",
};

function photoPublicUrl(path: string): string {
  const base = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim().replace(/\/$/, "");
  return `${base}/storage/v1/object/public/listing-photos/${path}`;
}

/**
 * 表单值 → API 栏位。文字与数字栏位送字串（服务端 zod：空字串 → null，数字字串 → 数字），
 * 地契 / 家私是选项，没选送 null。这样编辑时也能把栏位清空。
 */
function toPayload(v: Record<string, string>) {
  const out: Record<string, string | null> = {};
  for (const [k, val] of Object.entries(v)) out[k] = val.trim();
  out.tenure = v.tenure || null;
  out.furnishing = v.furnishing || null;
  return out;
}

export function ListingEditor({ locale, t, labels }: { locale: Locale; t: EditorDict; labels: Labels }) {
  const [state, setState] = useState<"loading" | "login" | "ready">("loading");
  const [agent, setAgent] = useState<Agent | null>(null);
  const [id, setId] = useState<string | null>(null);
  const [v, setV] = useState<Record<string, string>>({ ...EMPTY, source_locale: locale });
  const [tab, setTab] = useState<Locale>(locale);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [bad, setBad] = useState<string[]>([]);
  const [busy, setBusy] = useState<"save" | "submit" | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    (async () => {
      const me = await authedFetch("/api/agent/me").then((r) => r.json()).catch(() => null);
      if (!me?.ok) return setState("login");
      setAgent(me.agent as Agent);
      const editId = new URLSearchParams(window.location.search).get("id");
      if (editId) {
        const res = await authedFetch(`/api/listings/${editId}`).then((r) => r.json()).catch(() => null);
        if (res?.ok) {
          const l = res.listing as Record<string, unknown> & { listing_photos?: { path: string; sort: number }[] };
          const next = { ...EMPTY };
          for (const k of Object.keys(EMPTY)) if (l[k] !== null && l[k] !== undefined) next[k] = String(l[k]);
          setV(next);
          setTab(next.source_locale as Locale);
          setId(editId);
          setPhotos([...(l.listing_photos ?? [])].sort((a, b) => a.sort - b.sort).map((p) => ({ key: p.path, path: p.path, preview: photoPublicUrl(p.path) })));
        }
      }
      setState("ready");
    })();
  }, []);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setV({ ...v, [k]: e.target.value });
  const cls = (k: string) => `field${bad.includes(k) ? " bad" : ""}`;
  const err = (code: string | undefined) => t.errors[code ?? "generic"] ?? t.errors.generic;

  function addFiles(list: FileList | null) {
    if (!list) return;
    const files = [...list];
    if (files.some((f) => !isAcceptedPhoto(f))) setMsg({ ok: false, text: t.errors.bad_photo });
    const ok = files.filter(isAcceptedPhoto).slice(0, MAX_PHOTOS - photos.length);
    setPhotos([...photos, ...ok.map((f) => ({ key: `${f.name}-${f.size}-${Math.random()}`, file: f, preview: URL.createObjectURL(f) }))]);
  }
  const removePhoto = (i: number) => setPhotos(photos.filter((_, j) => j !== i));
  const moveLeft = (i: number) => {
    if (i === 0) return;
    const next = [...photos];
    [next[i - 1], next[i]] = [next[i], next[i - 1]];
    setPhotos(next);
  };

  /** 存草稿：建 / 改房源 → 上传新照片 → 回写照片顺序。返回房源 id，失败返回 null */
  async function save(): Promise<string | null> {
    if (!agent) return null;
    setBad([]);
    const payload = toPayload(v);
    let listingId = id;
    const res = listingId
      ? await authedFetch(`/api/listings/${listingId}`, { method: "PATCH", body: JSON.stringify(payload) })
      : await authedFetch("/api/listings", { method: "POST", body: JSON.stringify(payload) });
    const json = await res.json().catch(() => ({}));
    if (!json.ok) {
      if (Array.isArray(json.fields)) setBad(json.fields);
      setMsg({ ok: false, text: err(json.error) });
      return null;
    }
    listingId = listingId ?? (json.id as string);
    setId(listingId);
    window.history.replaceState(null, "", `?id=${listingId}`);

    const sb = getBrowserClient();
    const uploaded: Photo[] = [];
    for (const p of photos) {
      if (p.path) { uploaded.push(p); continue; }
      if (!sb || !p.file) { setMsg({ ok: false, text: t.errors.upload_failed }); return null; }
      // 压缩成 JPEG（长边 ≤1920px，去掉 EXIF / GPS），再用中介本人身份上传
      const out = await compressPhoto(p.file).catch(() => null);
      if (!out) { setMsg({ ok: false, text: t.errors.bad_photo }); return null; }
      const path = `${agent.id}/${listingId}/${crypto.randomUUID().replace(/-/g, "")}.${PHOTO_TYPES[out.type]}`;
      const up = await sb.storage.from("listing-photos").upload(path, out, { contentType: out.type, upsert: false });
      if (up.error) { setMsg({ ok: false, text: t.errors.upload_failed }); return null; }
      uploaded.push({ ...p, path });
    }
    setPhotos(uploaded);
    const pr = await authedFetch(`/api/listings/${listingId}`, { method: "PATCH", body: JSON.stringify({ photos: uploaded.map((p) => p.path) }) });
    const pj = await pr.json().catch(() => ({}));
    if (!pj.ok) { setMsg({ ok: false, text: err(pj.error) }); return null; }
    return listingId;
  }

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setBusy("save"); setMsg(null);
    const ok = await save();
    setBusy(null);
    if (ok) setMsg({ ok: true, text: t.saved });
  }

  async function onSubmit() {
    setBusy("submit"); setMsg(null);
    const listingId = await save();
    if (!listingId) return setBusy(null);
    const json = await authedFetch(`/api/listings/${listingId}/submit`, { method: "POST" }).then((r) => r.json()).catch(() => ({}));
    setBusy(null);
    setMsg(json.ok ? { ok: true, text: t.submitted } : { ok: false, text: err(json.error) });
  }

  if (state === "loading") return <p className="muted">{t.loading}</p>;
  if (state === "login" || !agent) return <p>{t.needLogin} <Link href={`/${locale}/agent/login`}>→</Link></p>;
  const verified = agent.status === "verified";

  return (
    <form className="form" style={{ maxWidth: 760 }} onSubmit={onSave} noValidate>
      <h1 style={{ margin: 0 }}>{t.title}</h1>
      {!verified && <p className="notice">{t.notVerified}</p>}
      <div className="row">
        <label className={cls("purpose")}><span>{t.purpose}</span>
          <select value={v.purpose} onChange={set("purpose")}><option value="sale">{t.sale}</option><option value="rent">{t.rent}</option></select>
        </label>
        <label className={cls("market")}><span>{t.market}</span>
          <select value={v.market} onChange={set("market")}><option value="subsale">{t.subsale}</option><option value="new_launch">{t.newLaunch}</option></select>
        </label>
        <label className={cls("property_type")}><span>{t.type}</span>
          <select value={v.property_type} onChange={set("property_type")}>{LISTING_PROPERTY_TYPES.map((p) => <option key={p} value={p}>{labels.types[p] ?? p}</option>)}</select>
        </label>
      </div>

      <label className={cls("source_locale")}><span>{t.sourceLocale}</span>
        <select value={v.source_locale} onChange={set("source_locale")}>{locales.map((l) => <option key={l} value={l}>{t.langTabs[l]}</option>)}</select>
        <small>{t.sourceHint}</small>
      </label>
      <div className="seg" role="tablist">
        {locales.map((l) => (
          <label key={l}><input type="radio" checked={tab === l} onChange={() => setTab(l)} />{t.langTabs[l]}{v[`title_${l}`] ? " ✓" : ""}</label>
        ))}
      </div>
      {locales.map((l) => (
        <div key={l} style={{ display: tab === l ? "grid" : "none", gap: 16 }}>
          <label className={cls(`title_${l}`)}><span>{t.titleLabel} ({t.langTabs[l]}){l === v.source_locale ? " *" : ""}</span>
            <input value={v[`title_${l}`]} onChange={set(`title_${l}`)} maxLength={140} lang={l === "zh" ? "zh-Hans" : l} />
          </label>
          <label className={cls(`description_${l}`)}><span>{t.descLabel} ({t.langTabs[l]})</span>
            <textarea rows={6} value={v[`description_${l}`]} onChange={set(`description_${l}`)} maxLength={5000} lang={l === "zh" ? "zh-Hans" : l}
              style={{ font: "inherit", padding: "10px 12px", border: "1px solid var(--border)", borderRadius: 8 }} />
          </label>
        </div>
      ))}

      <div className="row">
        <label className={cls("price_rm")}><span>{v.purpose === "rent" ? t.priceRent : t.price} *</span>
          <input type="number" inputMode="numeric" min={1} value={v.price_rm} onChange={set("price_rm")} required />
        </label>
        <label className={cls("state")}><span>{t.state}</span>
          <select value={v.state} onChange={set("state")}>{LISTING_STATES.map((s) => <option key={s} value={s}>{labels.states[s] ?? s}</option>)}</select>
        </label>
        <label className={cls("city")}><span>{t.city} *</span><input value={v.city} onChange={set("city")} maxLength={80} required /></label>
      </div>
      <label className={cls("project_name")}><span>{t.project}</span><input value={v.project_name} onChange={set("project_name")} maxLength={120} /></label>
      <div className="row">
        {(["bedrooms", "bathrooms", "built_up_sqft", "land_sqft"] as const).map((k) => (
          <label key={k} className={cls(k)}>
            <span>{{ bedrooms: t.bedrooms, bathrooms: t.bathrooms, built_up_sqft: t.builtUp, land_sqft: t.land }[k]}</span>
            <input type="number" inputMode="numeric" min={0} value={v[k]} onChange={set(k)} />
          </label>
        ))}
      </div>
      <div className="row">
        <label className={cls("tenure")}><span>{t.tenure}</span>
          <select value={v.tenure} onChange={set("tenure")}><option value="">{t.none}</option>{Object.entries(labels.tenure).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        </label>
        <label className={cls("furnishing")}><span>{t.furnishing}</span>
          <select value={v.furnishing} onChange={set("furnishing")}><option value="">{t.none}</option>{Object.entries(labels.furnishing).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        </label>
      </div>

      <section style={{ display: "grid", gap: 8 }}>
        <strong>{t.photos} ({photos.length}/{MAX_PHOTOS})</strong>
        <small className="muted">{t.photosHint}</small>
        <div className="cards" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))" }}>
          {photos.map((p, i) => (
            <div key={p.key} className="card" style={{ padding: 8, display: "grid", gap: 6 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.preview} alt="" style={{ width: "100%", aspectRatio: "4 / 3", objectFit: "cover", borderRadius: 6 }} />
              <div className="small" style={{ display: "flex", gap: 8, justifyContent: "space-between" }}>
                {i === 0 ? <span className="tag">{t.cover}</span> : <button type="button" className="linkbtn" onClick={() => moveLeft(i)}>{t.moveLeft}</button>}
                <button type="button" className="linkbtn" onClick={() => removePhoto(i)}>{t.remove}</button>
              </div>
            </div>
          ))}
        </div>
        {photos.length < MAX_PHOTOS && (
          <label className="field"><span>{t.addPhotos}</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
          </label>
        )}
      </section>

      <p className="small muted">{t.regNote.replace("{reg}", agent.reg_no).replace("{eno}", agent.agency_e_no ?? "—")}</p>
      {msg && <p className={msg.ok ? "notice" : "error"} role="status">{msg.text}</p>}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button className="btn" type="submit" disabled={busy !== null}>{busy === "save" ? t.saving : t.save}</button>
        <button className="btn" type="button" disabled={busy !== null || !verified} onClick={onSubmit}>{busy === "submit" ? t.submitting : t.submit}</button>
      </div>
    </form>
  );
}

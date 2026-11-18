"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/i18n";
import type { SiteDict } from "@/lib/site-i18n";
import { REG_TYPES } from "@/lib/validation";

type Props = { locale: Locale; t: SiteDict["register"]; areas: { value: string; label: string }[] };

export function AgentRegisterForm({ locale, t, areas }: Props) {
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bad, setBad] = useState<string[]>([]);
  const [ref, setRef] = useState("");

  useEffect(() => {
    setRef(new URLSearchParams(window.location.search).get("ref") ?? "");
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setBad([]);
    const f = new FormData(e.currentTarget);
    const payload = {
      email: f.get("email"), password: f.get("password"), name: f.get("name"), regType: f.get("regType"),
      regNo: f.get("regNo"), agency: f.get("agency"), agencyENo: f.get("agencyENo") ?? "", whatsapp: f.get("whatsapp"),
      area: f.get("area"), locale, refCode: ref, pdpaConsent: f.get("pdpa") === "on", website: f.get("website") ?? "",
    };
    try {
      const res = await fetch("/api/agent/register", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) return setDone(true);
      setBad(Array.isArray(json.fields) ? json.fields : []);
      setError(t.errors[json.error as string] ?? t.errors.generic);
    } catch {
      setError(t.errors.generic);
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="card">
        <h2>{t.doneTitle}</h2>
        <p>{t.doneText}</p>
      </div>
    );
  }

  const cls = (n: string) => `field${bad.includes(n) ? " bad" : ""}`;
  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <div className="row">
        <label className={cls("email")}><span>{t.email}</span><input name="email" type="email" autoComplete="email" required /></label>
        <label className={cls("password")}>
          <span>{t.password}</span>
          <input name="password" type="password" autoComplete="new-password" minLength={8} required />
          <small>{t.passwordHint}</small>
        </label>
      </div>
      <label className={cls("name")}><span>{t.name}</span><input name="name" autoComplete="name" required /></label>
      <div className="row">
        <label className={cls("regType")}>
          <span>{t.regType}</span>
          <select name="regType" defaultValue="REN">{REG_TYPES.map((r) => <option key={r}>{r}</option>)}</select>
        </label>
        <label className={cls("regNo")}><span>{t.regNo}</span><input name="regNo" required /></label>
      </div>
      <div className="row">
        <label className={cls("agency")}><span>{t.agency}</span><input name="agency" required /></label>
        <label className={cls("agencyENo")}><span>{t.agencyENo}</span><input name="agencyENo" /></label>
      </div>
      <div className="row">
        <label className={cls("whatsapp")}><span>{t.whatsapp}</span><input name="whatsapp" type="tel" inputMode="tel" placeholder="012-345 6789" required /></label>
        <label className={cls("area")}>
          <span>{t.area}</span>
          <select name="area" defaultValue="kl">{areas.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}</select>
        </label>
      </div>
      <label className={`check${bad.includes("pdpaConsent") ? " bad" : ""}`}>
        <input type="checkbox" name="pdpa" required /><span>{t.pdpa}</span>
      </label>
      <div className="hp" aria-hidden><input name="website" tabIndex={-1} autoComplete="off" /></div>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn" type="submit" disabled={submitting}>{submitting ? t.submitting : t.submit}</button>
    </form>
  );
}

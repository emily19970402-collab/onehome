"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Locale } from "@/lib/i18n";
import type { AgentDict } from "@/lib/agent-i18n";
import { authedFetch, getBrowserClient } from "@/lib/supabase-browser";

export function LoginForm({ locale, t }: { locale: Locale; t: AgentDict["login"] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [email, setEmail] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const sb = getBrowserClient();
    if (!sb) return setError(t.errors.not_configured);
    setBusy(true);
    setError(null);
    const password = String(new FormData(e.currentTarget).get("password") ?? "");
    const { error: err } = await sb.auth.signInWithPassword({ email: email.trim(), password });
    if (err) {
      setBusy(false);
      // 网站的 Supabase 公开密钥有问题时也会回 "Invalid API key"，不能当成密码错误（12-15 事故）
      if (/api key/i.test(err.message)) return setError(t.errors.not_configured);
      if (/confirm/i.test(err.message)) return setError(t.errors.unconfirmed);
      if (/invalid/i.test(err.message)) return setError(t.errors.invalid);
      return setError(t.errors.generic);
    }
    // 没有中介资料的账户（例如管理员）直接去核实管理页；中介去自己的核实页
    const me = await authedFetch("/api/agent/me").catch(() => null);
    setBusy(false);
    router.push(me?.status === 403 ? `/${locale}/admin/agents` : `/${locale}/agent/verify`);
  }

  async function onForgot() {
    const sb = getBrowserClient();
    if (!sb) return setError(t.errors.not_configured);
    if (!email.trim()) return setError(t.errors.email_required);
    setError(null);
    const { error: err } = await sb.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/${locale}/agent/reset-password`,
    });
    if (err) return setError(/api key/i.test(err.message) ? t.errors.not_configured : t.errors.generic);
    setInfo(t.resetSent);
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <label className="field">
        <span>{t.email}</span>
        <input name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="field">
        <span>{t.password}</span>
        <input name="password" type="password" autoComplete="current-password" required minLength={8} />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      {info && <p className="notice" role="status">{info}</p>}
      <button className="btn" type="submit" disabled={busy}>{busy ? t.submitting : t.submit}</button>
      <button type="button" className="linkbtn" onClick={onForgot}>{t.forgot}</button>
    </form>
  );
}

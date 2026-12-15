"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/i18n";
import type { AgentDict } from "@/lib/agent-i18n";
import { getBrowserClient } from "@/lib/supabase-browser";

/**
 * 重设密码（t027）：中介点了“忘记密码”邮件里的链接后来到这里。
 * supabase-js 会自动读取网址里的恢复凭证（#access_token…&type=recovery，或 ?code=），建立临时登录；
 * 有登录状态才显示表单，用 updateUser 设新密码。链接过期或用过 → 显示说明，请他重新申请。
 */
export function ResetPasswordForm({ locale, t }: { locale: Locale; t: AgentDict["reset"] }) {
  const [state, setState] = useState<"checking" | "ready" | "invalid" | "done">("checking");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const sb = getBrowserClient();
    if (!sb) return setState("invalid");
    if (/error_code=|error=/.test(window.location.hash + window.location.search)) return setState("invalid");
    let settled = false;
    const ready = () => { if (!settled) { settled = true; setState("ready"); } };
    const { data: sub } = sb.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) ready();
    });
    (async () => {
      const code = new URLSearchParams(window.location.search).get("code");
      if (code) await sb.auth.exchangeCodeForSession(code).catch(() => undefined);
      const { data } = await sb.auth.getSession();
      if (data.session) ready();
    })();
    const timer = window.setTimeout(() => { if (!settled) { settled = true; setState("invalid"); } }, 6000);
    return () => { sub.subscription.unsubscribe(); window.clearTimeout(timer); };
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const f = new FormData(e.currentTarget);
    const password = String(f.get("password") ?? "");
    const confirm = String(f.get("confirm") ?? "");
    if (password.length < 8) return setError(t.errors.too_short);
    if (password !== confirm) return setError(t.errors.mismatch);
    const sb = getBrowserClient();
    if (!sb) return setError(t.errors.not_configured);
    setBusy(true);
    const { error: err } = await sb.auth.updateUser({ password });
    setBusy(false);
    if (err) {
      if (/different from the old/i.test(err.message)) return setError(t.errors.same_password);
      if (/api key/i.test(err.message)) return setError(t.errors.not_configured);
      return setError(t.errors.generic);
    }
    window.history.replaceState(null, "", window.location.pathname); // 去掉网址里的凭证
    await sb.auth.signOut();
    setState("done");
  }

  if (state === "checking") return <p className="muted">{t.checking}</p>;
  if (state === "invalid") {
    return (
      <div className="card" style={{ display: "grid", gap: 8 }}>
        <p>{t.invalidLink}</p>
        <Link href={`/${locale}/agent/login`}>{t.requestAgain}</Link>
      </div>
    );
  }
  if (state === "done") {
    return (
      <div className="card" style={{ display: "grid", gap: 8 }}>
        <p>{t.done}</p>
        <Link href={`/${locale}/agent/login`}>{t.toLogin}</Link>
      </div>
    );
  }
  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <p className="muted">{t.intro}</p>
      <label className="field">
        <span>{t.password}</span>
        <input name="password" type="password" autoComplete="new-password" minLength={8} required />
        <small>{t.hint}</small>
      </label>
      <label className="field">
        <span>{t.confirm}</span>
        <input name="confirm" type="password" autoComplete="new-password" minLength={8} required />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn" type="submit" disabled={busy}>{busy ? t.submitting : t.submit}</button>
    </form>
  );
}

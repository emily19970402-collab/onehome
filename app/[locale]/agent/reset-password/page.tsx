import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n";
import { getAgentDict } from "@/lib/agent-i18n";
import { Header } from "../../founding/Header";
import { ResetPasswordForm } from "./ResetPasswordForm";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: `${getAgentDict(locale).reset.title} | One Home`, robots: { index: false, follow: false } };
}

/** 设新密码（忘记密码邮件的链接会带到这里） */
export default async function ResetPasswordPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getAgentDict(locale).reset;
  return (
    <>
      <Header locale={locale as Locale} path="agent/reset-password" />
      <main className="wrap section" style={{ maxWidth: 480 }}>
        <h1>{t.title}</h1>
        <ResetPasswordForm locale={locale as Locale} t={t} />
      </main>
    </>
  );
}

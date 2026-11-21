import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n";
import { getAgentDict } from "@/lib/agent-i18n";
import { Header } from "../../founding/Header";
import { LoginForm } from "./LoginForm";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: `${getAgentDict(locale).login.title} | One Home`, robots: { index: false } };
}

export default async function AgentLoginPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getAgentDict(locale).login;
  return (
    <>
      <Header locale={locale as Locale} path="agent/login" />
      <main className="wrap section" style={{ maxWidth: 480 }}>
        <h1>{t.title}</h1>
        <LoginForm locale={locale as Locale} t={t} />
        <p className="muted">
          {t.noAccount} <Link href={`/${locale}/agent/register`}>{t.register}</Link>
        </p>
      </main>
    </>
  );
}

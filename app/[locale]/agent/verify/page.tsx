import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n";
import { getAgentDict } from "@/lib/agent-i18n";
import { Header } from "../../founding/Header";
import { VerifyPanel } from "./VerifyPanel";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: `${getAgentDict(locale).verify.title} | One Home`, robots: { index: false } };
}

export default async function AgentVerifyPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <>
      <Header locale={locale as Locale} path="agent/verify" />
      <main className="wrap section" style={{ maxWidth: 640 }}>
        <VerifyPanel locale={locale as Locale} t={getAgentDict(locale).verify} />
      </main>
    </>
  );
}

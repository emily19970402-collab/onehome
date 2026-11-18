import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, isLocale, type Locale } from "@/lib/i18n";
import { getSiteDict } from "@/lib/site-i18n";
import { Header } from "../../founding/Header";
import { AgentRegisterForm } from "./AgentRegisterForm";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: `${getSiteDict(locale).register.title} | One Home`, robots: { index: false } };
}

export default async function AgentRegisterPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const s = getSiteDict(locale);
  return (
    <>
      <Header locale={locale as Locale} path="agent/register" />
      <main className="wrap section">
        <h1>{s.register.title}</h1>
        <p>{s.register.intro}</p>
        <AgentRegisterForm locale={locale as Locale} t={s.register} areas={getDict(locale).form.areas} />
      </main>
    </>
  );
}

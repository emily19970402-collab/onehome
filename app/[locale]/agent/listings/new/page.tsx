import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n";
import { getEditorDict } from "@/lib/listing-editor-i18n";
import { getSiteDict } from "@/lib/site-i18n";
import { Header } from "../../../founding/Header";
import { ListingEditor } from "./ListingEditor";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: `${getEditorDict(locale).title} | One Home`, robots: { index: false, follow: false } };
}

/** 中介刊登 / 编辑房源（t028 / r304）。新建：/agent/listings/new；编辑：/agent/listings/new?id=<房源 id> */
export default async function NewListingPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const s = getSiteDict(locale);
  return (
    <>
      <Header locale={locale as Locale} path="agent/listings/new" />
      <main className="wrap section">
        <ListingEditor
          locale={locale as Locale}
          t={getEditorDict(locale)}
          labels={{ types: s.types, states: s.states, tenure: s.tenure, furnishing: s.furnishing }}
        />
      </main>
    </>
  );
}

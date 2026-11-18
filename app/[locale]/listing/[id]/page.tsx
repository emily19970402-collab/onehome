import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { isLocale, type Locale } from "@/lib/i18n";
import { getSiteDict } from "@/lib/site-i18n";
import { formatPrice, getListing, pickText, waLink } from "@/lib/listings";
import { getServiceClient } from "@/lib/supabase";
import { Header } from "../../founding/Header";
import { WhatsAppButton } from "./WhatsAppButton";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ locale: string; id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  if (!isLocale(locale)) return {};
  const r = await getListing(id);
  if (!r) return {};
  const title = pickText(r.listing, "title", locale);
  return {
    title: `${title} | One Home`,
    description: pickText(r.listing, "description", locale).slice(0, 155),
    robots: r.listing.is_test ? { index: false } : undefined,
    alternates: { languages: { "zh-Hans": `/zh/listing/${id}`, en: `/en/listing/${id}`, ms: `/ms/listing/${id}` } },
  };
}

export default async function ListingPage({ params }: Props) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  const r = await getListing(id);
  if (!r) notFound();
  const { listing: l, photos } = r;
  const t = getSiteDict(locale);
  const lc = locale as Locale;

  // 记录浏览（失败不影响页面）
  getServiceClient()?.rpc("record_listing_view", { p_listing: l.id }).then(undefined, () => undefined);

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  const pageUrl = `https://${host}/${locale}/listing/${l.id}`;
  const title = pickText(l, "title", lc);
  const wa = waLink(l.agent_whatsapp, t.listing.waMessage(title, pageUrl));
  const facts: [string, string | number | null][] = [
    [t.listing.type, t.types[l.property_type] ?? l.property_type],
    [t.listing.market, t.markets[l.market] ?? l.market],
    [t.listing.bedrooms, l.bedrooms],
    [t.listing.bathrooms, l.bathrooms],
    [t.listing.builtUp, l.built_up_sqft ? `${l.built_up_sqft} sq ft` : null],
    [t.listing.land, l.land_sqft ? `${l.land_sqft} sq ft` : null],
    [t.listing.tenure, l.tenure ? t.tenure[l.tenure] : null],
    [t.listing.furnishing, l.furnishing ? t.furnishing[l.furnishing] : null],
  ];

  return (
    <>
      <Header locale={lc} path={`listing/${l.id}`} />
      <main className="wrap section" style={{ display: "grid", gap: 20 }}>
        <Link href={`/${locale}/search`}>← {t.listing.back}</Link>
        {l.is_test && <p className="notice">{t.listing.testNote}</p>}
        {photos.length > 0 && (
          <div className="gallery">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {photos.map((src, i) => <img key={src} src={src} alt={`${title} ${i + 1}`} loading={i ? "lazy" : "eager"} />)}
          </div>
        )}
        <div>
          <p className="lcard-price" style={{ fontSize: "1.8rem", margin: 0 }}>
            {formatPrice(l.price_rm, lc)}{l.purpose === "rent" ? t.search.perMonth : ""}
          </p>
          <h1 style={{ fontSize: "1.5rem" }}>{title}</h1>
          <p className="muted">{[l.project_name, l.city, t.states[l.state]].filter(Boolean).join(", ")}</p>
        </div>
        <section>
          <h2>{t.listing.details}</h2>
          <dl className="facts">
            {facts.filter(([, v]) => v !== null && v !== undefined).map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
        </section>
        {pickText(l, "description", lc) && (
          <section>
            <h2>{t.listing.description}</h2>
            <p style={{ whiteSpace: "pre-line" }}>{pickText(l, "description", lc)}</p>
          </section>
        )}
        {l.lat !== null && l.lng !== null && (
          <a href={`https://www.google.com/maps/search/?api=1&query=${l.lat},${l.lng}`} target="_blank" rel="noopener noreferrer">
            📍 {t.listing.map}
          </a>
        )}
      </main>
      <div className="agentbar">
        <div className="wrap">
          <div>
            <strong>{l.agent_name}</strong> <span className="tag tag-ok">✓ {t.search.verified}</span>
            <div className="small muted">
              {t.listing.regNo}: {l.agent_reg_no} · {l.agent_agency} · {t.listing.agencyENo}: {l.agency_e_no}
            </div>
          </div>
          <WhatsAppButton listingId={l.id} href={wa} label={t.listing.whatsapp} />
        </div>
      </div>
    </>
  );
}

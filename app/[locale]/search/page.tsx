import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n";
import { getSiteDict } from "@/lib/site-i18n";
import {
  PAGE_SIZE, PROPERTY_TYPES, STATES, formatPrice, parseSearchParams, photoUrl, pickText, searchListings,
  type SearchFilters,
} from "@/lib/listings";
import { Header } from "../founding/Header";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: `${getSiteDict(locale).search.title} | One Home` };
}

function qs(f: SearchFilters, page: number): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...f, page })) {
    if (v !== undefined && v !== "" && !(k === "page" && v === 1)) p.set(k, String(v));
  }
  const s = p.toString();
  return s ? `?${s}` : "";
}

export default async function SearchPage({ params, searchParams }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getSiteDict(locale);
  const f = parseSearchParams(await searchParams);
  const { configured, items, total } = await searchListings(f);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <Header locale={locale as Locale} path="search" />
      <main className="wrap section">
        <h1>{t.search.title}</h1>
        <form className="filters" method="get" role="search">
          <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
            <span>{t.search.purpose}</span>
            <div className="seg">
              <label><input type="radio" name="purpose" value="" defaultChecked={!f.purpose} />{t.search.any}</label>
              <label><input type="radio" name="purpose" value="sale" defaultChecked={f.purpose === "sale"} />{t.search.sale}</label>
              <label><input type="radio" name="purpose" value="rent" defaultChecked={f.purpose === "rent"} />{t.search.rent}</label>
            </div>
          </fieldset>
          <label className="field">
            <span>{t.search.state}</span>
            <select name="state" defaultValue={f.state ?? ""}>
              <option value="">{t.search.any}</option>
              {STATES.map((s) => <option key={s} value={s}>{t.states[s]}</option>)}
            </select>
          </label>
          <label className="field">
            <span>{t.search.city}</span>
            <input name="q" defaultValue={f.q ?? ""} placeholder={t.search.cityPlaceholder} maxLength={60} />
          </label>
          <label className="field">
            <span>{t.search.type}</span>
            <select name="type" defaultValue={f.type ?? ""}>
              <option value="">{t.search.any}</option>
              {PROPERTY_TYPES.map((p) => <option key={p} value={p}>{t.types[p]}</option>)}
            </select>
          </label>
          <label className="field">
            <span>{t.search.minPrice}</span>
            <input name="min" type="number" inputMode="numeric" min={0} defaultValue={f.min ?? ""} />
          </label>
          <label className="field">
            <span>{t.search.maxPrice}</span>
            <input name="max" type="number" inputMode="numeric" min={0} defaultValue={f.max ?? ""} />
          </label>
          <label className="field">
            <span>{t.search.bedrooms}</span>
            <select name="beds" defaultValue={f.beds !== undefined ? String(f.beds) : ""}>
              <option value="">{t.search.any}</option>
              {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}+</option>)}
            </select>
          </label>
          <label className="field">
            <span>{t.search.sort}</span>
            <select name="sort" defaultValue={f.sort ?? "newest"}>
              <option value="newest">{t.search.newest}</option>
              <option value="price_asc">{t.search.priceAsc}</option>
              <option value="price_desc">{t.search.priceDesc}</option>
            </select>
          </label>
          <button className="btn" type="submit">{t.search.submit}</button>
        </form>

        {!configured ? (
          <p className="notice">{t.search.notConfigured}</p>
        ) : (
          <>
            <div className="results-head"><strong>{t.search.results(total)}</strong></div>
            {items.length === 0 ? (
              <p className="muted">{t.search.empty}</p>
            ) : (
              <div className="cards">
                {items.map((l) => (
                  <Link key={l.id} href={`/${locale}/listing/${l.id}`} className="lcard">
                    <div className="lcard-img" style={l.cover_path ? { backgroundImage: `url(${photoUrl(l.cover_path)})` } : undefined}>
                      {l.is_promoted && <span className="tag">{t.search.promoted}</span>}
                    </div>
                    <div className="lcard-body">
                      <span className="lcard-price">
                        {formatPrice(l.price_rm, locale as Locale)}{l.purpose === "rent" ? t.search.perMonth : ""}
                      </span>
                      <strong>{pickText(l, "title", locale as Locale)}</strong>
                      <span className="lcard-meta">{l.city}, {t.states[l.state] ?? l.state} · {t.types[l.property_type] ?? l.property_type}</span>
                      <span className="lcard-meta">
                        {l.bedrooms ?? "–"} 🛏 · {l.bathrooms ?? "–"} 🛁{l.built_up_sqft ? ` · ${l.built_up_sqft} sq ft` : ""}
                      </span>
                      <span><span className="tag tag-ok">✓ {t.search.verified}</span></span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
            {pages > 1 && (
              <nav className="pager" aria-label="Pages">
                {f.page > 1 && <Link href={`/${locale}/search${qs(f, f.page - 1)}`}>{t.search.prev}</Link>}
                <span>{f.page} / {pages}</span>
                {f.page < pages && <Link href={`/${locale}/search${qs(f, f.page + 1)}`}>{t.search.next}</Link>}
              </nav>
            )}
          </>
        )}
      </main>
    </>
  );
}
